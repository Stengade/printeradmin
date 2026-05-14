import Request from "./request.js";
import Message from "./message.js";

export default class{
	static async list(){
		const r = await Request.get("api/devices.json");
		if(!r)return [];
		let list = [];
		for(let data of r.devices){
			list.push(data);
		}
		return list;
	}
	
	static async selectPrinter(port){
		let respons = await Request.post("api/select_printer.json", {port : port});
		if(!respons.isOkay){
			Message.error(respons.message);
			return false;
		}
		return true;
	}
}