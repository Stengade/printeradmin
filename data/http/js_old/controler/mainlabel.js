export default class{
	#img;
	#txt;
	#container;
	
	constructor(){
		let container = document.createElement("div");
		container.setAttribute("class", "elm");
		container.style.backgroundColor = "white";
		this.#container = container;	
			
		let img = document.createElement("img");
		img.src = "img/no-label.png";
		container.appendChild(img);
		this.#img = img;
			
		let txt = document.createElement("div");
		txt.setAttribute("class", "txt");
		txt.appendChild(document.createTextNode("Empty label"));
		container.appendChild(txt);
		this.#txt = txt;
			
		document.querySelector("#mainlabels").appendChild(container);
	}
	
	setBackground(backgroundcolor){
		this.#container.style.backgroundColor = backgroundcolor;
	}
	
	getBackground(){
		return this.#container.style.backgroundColor;
	}
	
	setImage(img){
		this.#img.src = img;
	}
	
	getImage(){
		return this.#img.src;
	}
	
	setText(txt){
		this.#txt.innerHTML = "";
		this.#txt.appendChild(document.createTextNode(txt));
	}
	
	getText(){
		return this.#txt.innerHTML;
	}
	
	remove(){
		this.#container.remove();
	}
};