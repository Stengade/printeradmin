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

export default{
	error(msg){message("error", msg)},
	okay(msg){message("okay", msg)}
};