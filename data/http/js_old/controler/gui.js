import Request from '../util/request.js';
import WebSocket from "../util/websocket.js";
import MainLabel from "./mainlabel.js";
import Message from "../util/message.js";

export default class{
	static #mainlabel = {};
	
	static async init(){
		WebSocket.addEventListener("MAIN_LABELCREATE", (data) => this.createEmptyMainLabel(data.id));
		WebSocket.addEventListener("MAIN_LABEL_UPDATE", (data) => {
			let label = this.#mainlabel[data.id];
			if(!label){
				console.error("Get a main label update on unknown id", data);
				return;
			}				
			
			if(label.getBackground() != data.color)label.setBackground(data.color);
			if(label.getImage() != data.image)label.setImage(data.image);
			if(label.getText() != data.text)label.setText(data.text);
		});
		WebSocket.addEventListener("MAIN_LABELREMOVE", (data) => this.removeMainLabel(data.id));
		
		let request = await Request.get("/api/gui.json");
		if(!request.isOkay){
			Message.error(request.message);
			return;
		}
		
		for(let label of request.mainLabel)
			this.createMainLabel(label.id, label.color, label.image, label.text);
	}
	
	static setMainLabelColor(id, color){
		let label = this.#mainlabel[id];
		if(!label)return;
		
		label.setBackground(color);
	}
	
	static setMainLabelText(id, txt){
		let label = this.#mainlabel[id];
		if(!label)return;
		
		label.setText(color);
	}
	
	static setMainLabelImage(id, src){
		let label = this.#mainlabel[id];
		if(!label)return;
		
		label.setImage(color);
	}
	
	static removeMainLabel(id){
		let label = this.#mainlabel[id];
		if(!label)return;
		
		label.remove();
		delete this.#mainlabel[id];
	}
	
	static createMainLabel(id, color, image, text){
		let container = new MainLabel();
		container.setBackground(color);
		container.setImage(image);
		container.setText(text);
		this.#addMainLabel(id, container);
	}
	
	static #addMainLabel(id, label){
		if(this.#mainlabel[id])this.#mainlabel[id].remove();
		this.#mainlabel[id] = label;
	}
}