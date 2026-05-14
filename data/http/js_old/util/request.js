const getResult = async function(request){
	const header = request.headers.get("content-type");
	if(header == "application/json")
		return await request.json();
	return await request.text();
}

export default class{
	static async get(url){
		const request = await fetch(url);
		if(!request.ok)return;
		return await getResult(request);
	}
	
	static async post(url, data){
		let post = new FormData();
		for(let k in data){
			post.append(k, data[k]);
		}
		const request = await fetch(url, {
			method  : "POST",
			body    : post
		});
		
		if(!request.ok)return;
		return await getResult(request);
	}
};