export default{
	/**
	* Get the first parent element there has a class name by 'name'
	* If no one exists it will return undefined
	*/
	getClass(dom, name){
		while(dom){
			if(!dom.classList)break;
			if(dom.classList.contains(name))return dom;
			dom = dom.parentNode;
		}
		return undefined;
	}
};