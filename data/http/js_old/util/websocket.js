var websocket;
var events = {};

const get_websocket_host = function(){
	let host = location.host;
	let pos = host.indexOf(":");
	if(pos != -1)return host.substring(0, pos);
	return host;
}

const init_websocket = function(){
	//The websocket is not a 2 ways system therefor we dont offer a way to write to the server.
	//The server will send a message when thinks happen and it is the client there should respons a propper way
	//on the message
	websocket = new WebSocket("ws://"+get_websocket_host()+":5000/");
	websocket.onmessage = async function(msg){
		let message = msg.data;
		let data = {};
		
		let pos = message.indexOf(" ");
		if(pos != -1){
			data = JSON.parse(message.substring(pos+1));
			message = message.substring(0, pos);
		}
		
		if(!events[message])return;
		
		for(let func of events[message]){
			func(data);
		}
	};
	websocket.onerror = () => {
		if (websocket.readyState !== WebSocket.CLOSED) {
			setTimeout(init_websocket, 2000);
		}
	};
}

init_websocket();

export default{
	addEventListener(name, func){
		if(typeof name != "string" || typeof func != "function")return;
		
		if(!events[name])events[name] = [func];
		else events[name].push(func);
	}
}