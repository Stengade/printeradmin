const PrinterList = [];
const testDirectoryName = /^([a-zA-Z0-9]*?)$/;

const post = async function(url, data){
	let post = new FormData();
	for(let k in data){
		post.append(k, data[k]);
	}

	const request = await fetch(url, {
			method  : "POST",
			body    : post
		});
			
	if(!request.ok)return;
	
	const header = request.headers.get("content-type");
	if(header == "application/json")
		return await request.json();
	return await request.text();
}

Element.prototype.getParentClass = function(name){
	let node = this;
	while(node && node.classList){
		if(node.classList.contains(name))return node;
		node = node.parentNode;
	}
};

Element.prototype.getParentelement = function(name){
	let node = this;
	while(node){
		if(node.nodeName.toLocaleLowerCase() == name)return node;
		node = node.parentNode;
	}
}

const getPrinterByUUID = function(uuid){
	for(printer of PrinterList){
		if(printer.uuid == uuid)return printer;
	}
}

const Message = (function(){
	const message = function(type, message){
		let container = document.querySelector("#message-container");
		if(!container){
			container = document.createElement("div");
			container.setAttribute("id", "message-container");
			document.body.appendChild(container);
		}
	
		const node = document.createElement("div");
		node.setAttribute("class", "node "+type);
		node.appendChild(document.createTextNode(message));
		node.addEventListener("transitionend", () => {
			node.remove();
			if(container.querySelectorAll(".node").length == 0)container.remove();
		});
		container.appendChild(node);
		setTimeout(() => node.classList.add("fade"), 5000);
	};

	return {
		error(msg){message("error", msg)},
		okay(msg){message("okay", msg)}
	};
})();

const page = (function(q, defaultPage){
	function Events(){
		this.events = {};
	};
	
	Events.prototype.release = function(name, callback){
		if(!this.events[name])return;
		
		let index = this.events[name].indexOf(callback);
		if(index == -1)return;
		this.events[name].splice(index, 1);
	};
	
	Events.prototype.add = function(name, callback){
		if(!this.events[name])this.events[name] = [];
		
		this.events[name].push(callback);
	};
	
	Events.prototype.trigger = function(name, data){
		if(!this.events[name])return;
		
		for(let callback of this.events[name])
			callback.apply(null, [data]);
	};
	
	const events = new Events();
	
	let websocket = new WebSocket("ws://"+location.hostname+":5000");
	websocket.onopen = function(){
		console.log("Connected to websocket");
	};
	
	websocket.onmessage = function(e){
		let data = JSON.parse(e.data);
		let printer;
		switch(data.type){
			case "PRINTER_CONNECTED":
				events.trigger("PRINTER_CONNECTED", {
					machine_type : data.machine_type,
					firmware     : data.firmware_name,
					uuid         : data.uuid
				});
			break;
			case "PRINTER_DISCONNECT":
				events.trigger("PRINTER_DISCONNECT", data.uuid);
			break;
			case "DIR_UPDATE":
				events.trigger("DIR_UPDTAE", data.path);
			break;
			case "PRINT_START":
				events.trigger("PRINT_START", getPrinterByUUID(data.uuid));
			break;
			case "PRINT_STOP":
				events.trigger("PRINT_STOP", getPrinterByUUID(data.uuid));
			break;
		}
	};
	
	
	function query_get(n){
		let s = window.location.search;
		if(!s)return undefined;
		
		s = s.substring(1).split("&");
		for(let e of s){
			let [name, value] = e.split("=");
			if(decodeURIComponent(name) == n)return decodeURIComponent(value);
		}
	}
	
	let init = false;
	
	function goto(t){
		history.pushState({}, "", t);
		if(init)loadPage(query_get(q));
	}
	
	let list = {};
	
	if(!query_get(q))goto("?"+q+"="+defaultPage);
	
	init = true;
	
	events.add("PRINTER_CONNECTED", function(data){
		PrinterList.push(data);
	});
	
	events.add("PRINTER_DISCONNECT", function(uuid){
		let index = PrinterList.find((data) => data.uuid == uuid);
		if(index == -1)return;
		PrinterList.splice(index, 1);
	});
	
	events.add("PRINT_START", (printer) => {
		Message.okay("Printer "+printer.machine_type+" has started a job");
		printer.isPrinting = true;
	});
	
	events.add("PRINT_STOP", (printer) => {
		Message.okay("Printer "+printer.machine_type+" has ended a job");
		printer.isPrinting = true;
	});
	
	let pageEvent = [];
	
	function ClientEvent(){
		for(const element of pageEvent)events.release(element.name, element.callback);
		pageEvent = [];
	}
	
	function PageEvent(){
		
	}
	
	PageEvent.prototype.query = function(name){
		return query_get(name);
	};
	
	PageEvent.prototype.goto = function(args){
		if(!args["page"]){
			console.log("When call PageEvent.goto(args) There must be a property name 'page'", args);
			return;
		}
		
		let query = [];
		query.push(encodeURIComponent(q)+"="+encodeURIComponent(args.page));
		for(let key in args){
			if(key == "page")continue;
			query.push(encodeURIComponent(key)+"="+encodeURIComponent(args[key]));
		}
		
		goto("?"+query.join("&"));
	};
	
	PageEvent.prototype.addEvent = function(name, callback){
		if(typeof callback != "function"){
			console.error("When call PageEvent.addEvent(name, callback) callback is expected to be function", callback);
			return;
		}
		
		pageEvent.push({name : name, callback : callback});
		events.add(name, callback);
	};
	
	function loadPage(name){
		if(!list[name]){
			console.error("Unknown page", name);
			Message.error("Page not found");
			return;
		}
		
		currentEvent = new ClientEvent();
		
		document.querySelector("#body").innerHTML = "";	
		list[name](new PageEvent());
		console.log("Loaded page", name);
	}
	
	function Page(){
		
	}
	
	Page.prototype.add = function(name, callback){
		if(list[name]){
			console.error("A page exists allready", name);
			return;
		}
		
		if(typeof callback != "function"){
			console.log("When call Page.add(name, callback) Callback expected to be function", callback);
			return;
		}
		
		list[name] = callback;
		console.log("Added page", name);
	};
	
	window.addEventListener("load", function(){
		document.querySelector("#top .text").onclick = () => goto("?"+encodeURIComponent(q)+"="+encodeURIComponent(defaultPage));
		loadPage(query_get(q))
	});
	
	return new Page();
})("p", "home");


page.add("home", function(e){
	const home = document.createElement("div");
	document.title = "PrinterAdmin home";
	
	home.onclick = function(event){
		const printer = event.target.getParentClass("elm");
		if(!printer)return;
		
		e.goto({page : "printer", uuid : printer.dataset.uuid});
	};
	
	home.setAttribute("id", "home");
	function addPrinter(printer){
		if(home.classList.contains("empty")){
			home.classList.remove("empty");
			home.innerHTML = "";
		}
		
		const container = document.createElement("div");
		container.setAttribute("class", "elm");
		if(printer.isPrinting)
			container.classList.add("printing");
		container.dataset.uuid = printer.uuid;
		
		const img = document.createElement("img");
		img.src = "img/printer.png";
		container.appendChild(img);
		
		const printjob = document.createElement("div");
		printjob.setAttribute("class", "printjob");
		container.appendChild(printjob);
		
		const name = document.createElement("div");
		name.setAttribute("class", "name");
		name.appendChild(document.createTextNode(printer.machine_type));
		container.appendChild(name);
		
		const firmware = document.createElement("div");
		firmware.setAttribute("class", "firmware");
		firmware.appendChild(document.createTextNode(printer.firmware));
		container.appendChild(firmware);
		
		const uuid = document.createElement("div");
		uuid.setAttribute("class", "uuid");
		uuid.appendChild(document.createTextNode(printer.uuid));
		container.appendChild(uuid);
		
		home.appendChild(container);
	}
	
	function removePrinter(uuid){
		for(dom of home.querySelectorAll(".elm")){
			if(dom.dataset.uuid == uuid){
				dom.remove();
				return;
			}
		}
	}
	
	document.querySelector("#body").appendChild(home);
	if(PrinterList.length)PrinterList.forEach(addPrinter);
	else{
		home.classList.add("empty");
		home.appendChild(document.createTextNode("No printer connected"));
		document.title = "No printer connected";
	}
	
	e.addEvent("PRINTER_CONNECTED", (data) => addPrinter(data));
	e.addEvent("PRINTER_DISCONNECT", (uuid) => removePrinter(uuid));
	e.addEvent("PRINT_STOP", (printer) => {
		document.querySelector("#home .elm[data-uuid='"+printer.uuid+"']").classList.remove("printing");
	});
});

const updatePath = async function(){
	const path = document.querySelector("#left-menu .file-view .top .path").textContent;
	
	const respons = await post("api/path.json", {
		path : path
	});
	
	if(!respons)return;
	
	const context = document.querySelector("#left-menu .file-view .context");
	context.innerHTML = "";
	
	if(!respons.list.length){
		const empty = document.createElement("div");
		empty.setAttribute("class", "empty");
		empty.appendChild(document.createTextNode("The path is empty"));
		context.appendChild(empty);
		return;
	}
	
	const table = document.createElement("table");
	for(item of respons.list){
		const isFile = item.endsWith(".gcode");
		const tr = document.createElement("tr");
		tr.setAttribute("type", (isFile ? "file" : "dir"));
		
		const imgtd = document.createElement("td");
		imgtd.setAttribute("class", "img");
		
		let img = document.createElement("img");
		if(isFile)img.src = "img/gcode-fil.png";
		else img.src = "img/folder.png";
		imgtd.appendChild(img);
		
		tr.appendChild(imgtd);
		
		const th = document.createElement("th");
		th.appendChild(document.createTextNode(item));
		tr.appendChild(th);
		
		const rename = document.createElement("td");
		rename.style.cursor = "pointer";
		rename.classList.add("rename");
		
		img = document.createElement("img");
		img.src = "img/rename-"+(isFile ? "file" : "dir")+".png"; 
		rename.appendChild(img); 
		
		tr.appendChild(rename);
		
		const del = document.createElement("td");
		del.classList.add("delete");
		del.style.cursor = "pointer";
		del.title = "Delete "+(isFile ? "file" : "folder");
		img = document.createElement("img");
		img.src = "img/delete.png";
		del.appendChild(img);
		tr.appendChild(del);
		
		if(!isFile){
			rename.title = "Rename folder";
			del.setAttribute("colspan", "2");
		}else{
			rename.title = "Rename file";
			const print = document.createElement("td");
			print.title = "Print filer";
			print.style.cursor = "pointer";
			print.classList.add("print");
			img = document.createElement("img");
			img.src = "img/print-file.png";
			print.appendChild(img);
			tr.appendChild(print);
		}		
		
		table.appendChild(tr);
	}
	
	table.addEventListener("click", async function(e){
		let tr = e.target.getParentelement("tr");
		if(!tr)return;
		
		const isFile = tr.getAttribute("type") == "file";
		
		if(!isFile && e.target.nodeName == "TH"){
			let folderspan = document.createElement("span");
			folderspan.appendChild(document.createTextNode(tr.querySelector("th").innerHTML+"/"));
			document.querySelector("#left-menu .file-view .top .path").appendChild(folderspan);
			folderspan.title = "Go to "+path+tr.querySelector("th").innerHTML+"/";
			updatePath();
			return;
		}
		
		let name = tr.querySelector("th").innerHTML;
		
		if(e.target.getParentClass("rename")){
			let p = prompt("Rename "+(isFile ? "file" : "folder"), name);
			if(!p || p == name)return;
			
			let result = await post("api/path_rename.json", {
				path    : path,
				name    : name,
				newname : p
			});
				
			if(!result.isOkay)Message.error(result.message);
			else Message.okay("Rename success");
			
			return;
		}
		
		if(e.target.getParentClass("delete")){
			if(confirm("Are you sure you want ot delete the "+(isFile ? "file" : "folder"))){
				let result = await post("api/path_delete.json", {
					path : path+name
				});
					
				if(!result.isOkay)Message.error(result.message);
				else Message.okay("Deleted successfull");
			}
			return;
		}
		
		if(e.target.getParentClass("print")){
			let respons = await post("api/printfile.json", {file : path+name, uuid : document.querySelector("#uuid").innerHTML});
			if(!respons.isOkay)
				Message.error(respons.message);
		}
	});
	
	context.appendChild(table);
};

page.add("printer", function(e){
	let uuid = e.query("uuid");
	if(!uuid){
		Message.error("Missing uuid for the selected printer");
		e.goto({page : "home"});
		return;
	}
	
	const printer = getPrinterByUUID(uuid);
	if(!printer){
		Message.error("Unknown printer selected");
		e.goto({page : "home"});
		return;
	}
	
	e.addEvent("PRINTER_DISCONNECT", (_uuid) => {
		if(uuid == _uuid){
			Message.error("The selected printer was disconnected");
			e.goto({page : "home"});
		}
	});
	
	const body = document.querySelector("#body");
	
	const left = document.createElement("div");
	left.setAttribute("id", "left-menu");
	
	let logo = document.createElement("div");
	logo.setAttribute("class", "logo");
	left.appendChild(logo);
	
	let img = document.createElement("div");
	img.setAttribute("class", "img");
	logo.appendChild(img);
	
	let info = document.createElement("div");
	info.setAttribute("class", "info");
	left.appendChild(info);

	let container = document.createElement("div");
	container.setAttribute("class", "container");
	info.appendChild(container);
	
	let name = document.createElement("div");
	name.setAttribute("class", "name");
	name.appendChild(document.createTextNode("Machine"));
	container.appendChild(name);
	
	let context = document.createElement("div");
	context.setAttribute("class", "context");
	context.appendChild(document.createTextNode(printer.machine_type));
	container.appendChild(context);
	
	container = document.createElement("div");
	container.setAttribute("class", "container");
	info.appendChild(container);
		
	name = document.createElement("div");
	name.setAttribute("class", "name");
	name.appendChild(document.createTextNode("Firmware"));
	container.appendChild(name);
		
	context = document.createElement("div");
	context.setAttribute("class", "context");
	context.appendChild(document.createTextNode(printer.firmware));
	container.appendChild(context);
	
	container = document.createElement("div");
	container.setAttribute("class", "container");
	info.appendChild(container);
			
	name = document.createElement("div");
	name.setAttribute("class", "name");
	name.appendChild(document.createTextNode("UUID"));
	container.appendChild(name);
			
	context = document.createElement("div");
	context.setAttribute("class", "context");
	context.setAttribute("id", "uuid")
	context.appendChild(document.createTextNode(printer.uuid));
	container.appendChild(context);
	
	let fileview = document.createElement("fieldset");
	fileview.setAttribute("class", "file-view");
	let legend = document.createElement("legend");
	legend.appendChild(document.createTextNode("File viewer"));
	fileview.appendChild(legend);
	
	let filetop = document.createElement("div");
	filetop.setAttribute("class", "top");
	
	let currentPath = document.createElement("div");
	currentPath.setAttribute("class", "path");
	let cps = document.createElement("span");
	cps.appendChild(document.createTextNode("/"));
	cps.title = "Go to root";
	currentPath.appendChild(cps);
	filetop.appendChild(currentPath);
	
	currentPath.addEventListener("mousemove", function(e){
		let target = e.target
		let hasFound = target.nodeName != "SPAN";
		for(let dom of currentPath.querySelectorAll("span")){
			if(hasFound)
				dom.classList.remove("underscore");
			else
				dom.classList.add("underscore");
			
			if(!hasFound && target.isSameNode(dom)){
				hasFound = true;
			}
		}
	});
	
	currentPath.addEventListener("mouseleave", function(){
		for(let dom of currentPath.querySelectorAll("span.underscore"))
			dom.classList.remove("underscore");
	});
	
	currentPath.addEventListener("click", function(e){
		if(e.target.nodeName != "SPAN")return;
		for(let dom of currentPath.querySelectorAll("span:not(.underscore)"))
			dom.remove();
		
		updatePath();
	});
	
	let option = document.createElement("div");
	option.setAttribute("class", "option");
	filetop.appendChild(option);
	
	let uploadelm = document.createElement("input");
	uploadelm.setAttribute("type", "file");
	uploadelm.setAttribute("accept", ".gcode");
	uploadelm.style.display = "none";
	uploadelm.addEventListener("change", async function(){
		let result = await post("api/upload.json", {
			"path" : currentPath.textContent,
			"file" : uploadelm.files[0]
		});
			
		if(!result.isOkay){
			Message.error(result.message);
		}
	});
	body.appendChild(uploadelm);
	
	let upload = document.createElement("img");
	upload.src = "img/gcode-upload.png";
	option.appendChild(upload);
	
	upload.addEventListener("click", function(){
		uploadelm.click();
	});
	
	let newpath = document.createElement("img");
	newpath.src = "img/new-path.png";
	newpath.addEventListener("click", async function(){
		let p = prompt("The new directory name:");
		if(!p)return;
		
		if(!testDirectoryName.test(p)){
			Message.error("Invalid directory name: "+p);
			return;
		}
		
		let result = await post("api/path_create.json", {
			path : currentPath.textContent,
			name : p
		});
			
		if(!result.isOkay){
			Message.error(result.message);
			return;
		}
			
		Message.okay("Directory was created");
	});
	option.appendChild(newpath);
	
	fileview.appendChild(filetop);
	
	let path_context = document.createElement("div");
	path_context.setAttribute("class", "context");
	fileview.appendChild(path_context);
	
	left.appendChild(fileview);
	
	body.appendChild(left);
	
	updatePath();
	
	e.addEvent("DIR_UPDTAE", function(path){
		if(path != currentPath.textContent)return;
		
		updatePath();
	});
});

