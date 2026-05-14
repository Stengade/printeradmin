import Request from './util/request.js';
import Usb from "./util/usb.js";
import TopMenu from "./controler/topmenu.js";
import FileView from "./controler/fileview.js";
import GUI from "./controler/gui.js";
import Message from "./util/message.js";
import WebSocket from "./util/websocket.js";

let websocket;

class PrinterAdmin{
	static #selectedPrinter;
	
	static async init(){
		this.isInit = true;
		const data = await Request.get("api/connection.json");
		
		if(data.isConnected){
			this.#selectedPrinter = "";
			let container = document.querySelector("#information .main .has_printer");
			let dom = container.querySelector(".machine_name");
			dom.innerHTML = "";
			dom.appendChild(document.createTextNode(data.machine_type));
			dom = container.querySelector(".firmware");
			dom.innerHTML = "";
			dom.appendChild(document.createTextNode(data.firmware_name));
			dom = container.querySelector(".uuid");
			dom.innerHTML = "";
			dom.appendChild(document.createTextNode(data.uuid));
			
			if(data.isPrinting){
				printing_start();
				update_printing_state(data.printStatus.proccess+"%", data.printStatus.time);
			}
		}else{
			this.#selectedPrinter = undefined;
		}
		
		this.#selectPrinterFinish();
	}
	
	static hasSelectedPrinter(){
		return this.#selectedPrinter != undefined;
	}
	
	static async selectPrinter(port){
		if(this.hasSelectedPrinter()){
			Message.error("Cant select a new printer when there is a active printer");
			return;
		}
		
		if(await Usb.selectPrinter(port)){
			this.#selectedPrinter = "";
		}
		
		this.#selectPrinterFinish();
	}
	
	static #selectPrinterFinish(){
		if(this.hasSelectedPrinter()){
			document.body.classList.remove("not-connected");
		}else{
			document.body.classList.add("not-connected");
		}
	}
	
	static printFile(path){
		if(!this.hasSelectedPrinter())return false;
		Request.post("api/printfile.json", {file : path});
	}
}

window.onload = async function(){
	await PrinterAdmin.init();
	TopMenu.init(PrinterAdmin);
	FileView.init(PrinterAdmin);
	GUI.init();
};

const printing_start = function(){
	update_printing_state("0%", "unknown");
	document.body.classList.add("printer");
};

const convert_print_time = function(time){
	if(isNaN(time))return "";
	
	let parts = [];
	
	if(time >= 60){
		let t = Math.floor(time / 60);
		parts.push(t+"t");
		time -= t * 60;
	}
	
	if(time != 0 || parts.length == 0){
		parts.push(time+"m");
	}
	
	return parts.join(" ");
}

const update_printing_state = function(procent, time){
	const container = document.querySelector("#information .main .printer-status .status");
	
	const p = container.querySelector(".procent");
	p.innerHTML = "";
	p.appendChild(document.createTextNode(procent));
	
	const t = container.querySelector(".time");
	t.innerHTML = "";
	t.appendChild(document.createTextNode(convert_print_time(parseInt(time))));
	
	container.style.setProperty("--status", procent);
};

WebSocket.addEventListener("PRINTER_SELECTED", async() => await PrinterAdmin.init());
WebSocket.addEventListener("PRINTER_DISCONNECTED", () => PrinterAdmin.setNoPrinter());
WebSocket.addEventListener("PRINT_START", printing_start);
WebSocket.addEventListener("PRINT_END", () => document.body.classList.remove("printer"));
WebSocket.addEventListener("PRINT_STATUS", (data) => update_printing_state(data.proccess+"%", data.time));