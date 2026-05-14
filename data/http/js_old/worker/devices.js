const doUpdate = async function(){
	const request = await fetch("../../api/devices.json");
	if(!request.ok)return;
	postMessage(await request.json());
};

const update = function(){
	setTimeout(async function(){
		await doUpdate();
		update();
	}, 5000);
};

update();