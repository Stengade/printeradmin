window.onload = function(){
	document.querySelectorAll(".head").forEach(function(elm){
		elm.onclick = head_click;
	});
};

const head_click = function(){
	this.parentNode.classList.toggle("open");
};