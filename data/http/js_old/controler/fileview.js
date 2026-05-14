import Request from "../util/request.js";
import Message from "../util/message.js";
import DomHelper from "../util/domhelper.js";
import WebSocket from "../util/websocket.js";

let pathDisplay;
let container;
let testDirectoryName = /^([a-zA-Z0-9]*?)$/;
let input;
let PrintAdmin;

const onUploadClick = function(){
	input.click();
};

const compinePath = function(p1, p2){
	if(p1 != "/" && p1[-1] != "/")p1 += "/";
	if(p2[0] == "/")p2 = p2.substring(1);
	return p1+p2;
};

const onPathCreate = async function(){
	let p = prompt("The new directory name:");
	if(!p)return;
	
	if(!testDirectoryName.test(p)){
		Message.error("Invalid directory name: "+p);
		return;
	}
	
	let result = await Request.post("api/path_create.json", {
		path : pathDisplay.innerHTML,
		name : p
	});
	
	if(!result.isOkay){
		Message.error(result.message);
		return;
	}
	
	Message.okay("Directory was created");
	select(compinePath(pathDisplay.innerHTML, p));
};

const displayPath = function(path){
	pathDisplay.innerHTML = "";
	pathDisplay.appendChild(document.createTextNode(path));
};

const displayEmptyPath = function(){
	setParent(pathDisplay.innerHTML);
	let dom = document.createElement("div");
	dom.setAttribute("class", "empty");
	dom.appendChild(document.createTextNode("Current path is empty"));
	container.appendChild(dom);
}

const setParent = function(path){
	if(path != "/"){
		let dom = document.createElement("div");
		dom.setAttribute("class", "node parent");
		
		let image = document.createElement("div");
		image.setAttribute("class", "img");
		dom.appendChild(image);
		
		dom.appendChild(document.createTextNode("Parent"));
		container.appendChild(dom);
	}
}

const select = async function(path){
	displayPath(path);
	const elm = await Request.post("api/path.json", {path : path});
	if(!elm.isOkay){
		Message.error(elm.message);
		if(path == "/")return;
		select("/");
		return;
	}
	
	container.innerHTML = "";
	if(!elm.list.length){
		displayEmptyPath();
		return;
	}
	
	let dom;
	
	setParent(path);
	
	for(let p of elm.list){
		dom = document.createElement("div");
		dom.dataset.name = p;
		dom.setAttribute("class", "node");
		let isFile = p.endsWith(".gcode");
		if(isFile)dom.classList.add("file");
		else dom.classList.add("dir");
		
		let image = document.createElement("div");
		image.setAttribute("class", "img");
		dom.appendChild(image);
		
		let text = document.createElement("div");
		text.setAttribute("class", "text");
		text.appendChild(document.createTextNode(p));
		dom.appendChild(text);
		
		let option = document.createElement("div");
		option.setAttribute("class", "option");
		
		let sub = document.createElement("div");
		sub.setAttribute("class", "rename");
		sub.setAttribute("title", "Rename");
		option.appendChild(sub);
		
		sub = document.createElement("div");
		sub.setAttribute("class", "del");
		sub.setAttribute("title", "Delete");
		option.appendChild(sub);
		
		sub = document.createElement("div");
		sub.setAttribute("class", "print");
		sub.setAttribute("title", "Print file");
		option.appendChild(sub);
		
		dom.appendChild(option);
		
		container.appendChild(dom);
	}
};

const selectParent = function(){
	let array = pathDisplay.innerHTML.split("/");
	array.pop();
	let result = array.join("/");
	select(result.length == 0 ? "/" : result);
};

const deletePath = async function(path){
	let result = await Request.post("api/path_delete.json", {
		path : path
	});
	
	if(!result.isOkay)Message.error(result.message);
	else Message.okay("Deleted successfull");
};

const rename = async function(path, name){
	let newname = prompt("The new name:", name);
	if(!newname || newname == name)return;//no change
	
	let result = await Request.post("api/path_rename.json", {
		path    : path,
		name    : name,
		newname : newname
	});
	
	if(!result.isOkay)Message.error(result.message);
	else Message.okay("Rename success");
};

const onContainerClick = function(event){
	let target = event.target;
	let parent = DomHelper.getClass(target, "parent");
	if(parent){
		selectParent();
		return;
	}
	
	if(target.classList.contains("del")){
		let node = DomHelper.getClass(target, "node");
		if(confirm("Are you sure you want to delete this?"))
			deletePath(compinePath(pathDisplay.innerHTML, node.dataset.name));
		return;
	}
	
	if(target.classList.contains("rename")){
		let node = DomHelper.getClass(target, "node");
		rename(pathDisplay.innerHTML, node.dataset.name);
		return;
	}
	
	if(target.classList.contains("print")){
		if(!PrintAdmin.hasSelectedPrinter()){
			Message.error("Cant print a file before a printer is selected");
			return;
		}
		if(document.body.classList.contains("printer")){
			Message.error("Cant start a print before the current job is done");
			return;
		}
		let node = DomHelper.getClass(target, "node");
		PrintAdmin.printFile(compinePath(pathDisplay.innerHTML, node.dataset.name));
		return;
	}
	
	let text = DomHelper.getClass(target, "text");
	if(text){
		if(text.parentNode.classList.contains("file"))return;
		select(compinePath(pathDisplay.innerHTML, text.parentNode.dataset.name));
		return;
	}
};

const startUpload = async function(event){
	if(input.files.length == 0)return;
	
	let result = await Request.post("api/upload.json", {
		"path" : pathDisplay.innerHTML,
		"file" : input.files[0]
	});
	
	if(!result.isOkay){
		Message.error(result.message);
		return;
	}
};

WebSocket.addEventListener("DIR_UPDATE", () => select(pathDisplay.innerHTML));

export default{
	init(pa){
		PrintAdmin = pa;
		document.querySelector("#information .main .file-view .head .upload_file").onclick = onUploadClick;
		document.querySelector("#information .main .file-view .head .create_directory").onclick = onPathCreate;
		input = document.querySelector("#upload_file");
		input.addEventListener("change", startUpload);
		pathDisplay = document.querySelector("#information .main .file-view .head .path");
		container = document.querySelector("#information .main .file-view .content");
		container.addEventListener("click", onContainerClick);
		select("/");
	}
};