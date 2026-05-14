import Usb from "../util/usb.js";
import DomHelper from "../util/domhelper.js";
import Message from "../util/message.js";
import Request from "../util/request.js";

let topmenu;
let innerlogo;
let container;
let PrinterAdmin;
let hasprinter;
let deviceWorker;

const isTopMenuOpen = () => topmenu.classList.contains("open");

const addPrinterToList = function(elm){
	const container = document.createElement("div");
	container.setAttribute("class", "printer-container");
	container.dataset.port = elm.port;
						
	const logo = document.createElement("div");
	logo.setAttribute("class", "printer-logo");
	container.appendChild(logo);
						
	const title = document.createElement("div");
	title.setAttribute("class", "title");
	title.appendChild(document.createTextNode(elm.machine));
	container.appendChild(title);
						
	hasprinter.appendChild(container);
}

const worker_resive = function(json){
	//we got a list fromt the worker.
	//even this worker has been terminated it can happen we got a message from the worker
	if(PrinterAdmin.hasSelectedPrinter())return;
	
	let devices = json.devices;
	
	//if no data is avariabel empty the list and set no printer message
	if(!devices.length){
		emptyHasPrinter();
		hasprinter.style.display = "none";
		hide_bases();
		noPrinter();
		return;
	}
	
	emptyHasPrinter();
	hide_bases();
	hasprinter.style.display = "block";
	for(let elm of devices)addPrinterToList(elm);
};

const hide_bases = function(){
	for(let dom of document.querySelectorAll("#top-menu .container .base"))
		dom.style.display = "none";
};

const noPrinter = function(){
	document.querySelector("#top-menu .container .no-printer").style.display = "block";
};

const emptyHasPrinter = function(){
	for(let dom of hasprinter.querySelectorAll(".printer-container"))
		dom.remove();
};

const printer_menu = function(){
	const element = document.querySelector("#top-menu .container .connected");
	
	document.querySelector("#button-deconnect-printer").onclick = async() => {
		if(!PrinterAdmin.hasSelectedPrinter())return;
		
		let result = await Request.get("/api/disconnect_printer.json");
		if(!result.isOkay)Message.error(result.message);
		else Message.okay("Disconnected printer");
		setTimeout(() => trigger_open(), 1000);
	};
	
	document.querySelector("#button-autohome-printer").onclick = async() => {
		if(!PrinterAdmin.hasSelectedPrinter())return;
		
		Message.okay("Begin autohome");
		let result = await Request.get("api/autohome.json");
		if(!result.isOkay)Message.error("Auto home failed");
		else Message.okay("Auto home finish");
	};
	
	element.style.display = "block";
}

const trigger_open = async function(){
	//we can call trigger_open when state change
	close_worker();
	
	hide_bases();
	if(PrinterAdmin.hasSelectedPrinter()){
		printer_menu();
		return;
	}
	deviceWorker = new Worker("js/worker/devices.js");
	deviceWorker.onmessage = (data) => worker_resive(data.data);
	deviceWorker.onerror = (data) => console.error(data.message);

	const usb = await Usb.list();
	if(usb.length == 0){
		noPrinter();
		return;
	}
	
	emptyHasPrinter();
	hasprinter.style.display = "block";
	for(let elm of usb)addPrinterToList(elm);
};

const close_worker = function(){
	if(deviceWorker){
		deviceWorker.terminate();
		deviceWorker = null;
	}
};

const trigger_close = function(){
	close_worker();
	container.classList.add("begin_close");
	container.style.height = "0px";
};

const init = function(pa){
	PrinterAdmin = pa;
	topmenu = document.querySelector("#top-menu");
	innerlogo = document.querySelector("#top-menu .inner-logo");
	container = document.querySelector("#top-menu .container");
	hasprinter = document.querySelector("#top-menu .container .has_printer");
	
	hasprinter.addEventListener("click", async function(event){
		const dom = DomHelper.getClass(event.target, "printer-container");
		if(!dom)return;//no dom found
		try{
			await pa.selectPrinter(dom.dataset.port);
			trigger_open();
		}catch(e){
			Message.error(e);
		}
	});
	
	topmenu.addEventListener("transitionend", function(){
		if(event.propertyName == "top" && this.classList.contains("open")){
			container.style.height = "150px";
		}else if(event.propertyName == "height" && container.classList.contains("begin_close")){
			container.classList.remove("begin_close");
			topmenu.classList.remove("open");
		}
	});
	
	innerlogo.addEventListener("click", async function(){
		//are we in close or open state?
		if(isTopMenuOpen())
			trigger_close();
		else 
			await trigger_open();
		topmenu.classList.add("open");
	});
};

export default{
	init : init
};