package main.api;

public class ApiDirUpdate {
	public String type = "DIR_UPDATE";
	public String path = "";
	
	public ApiDirUpdate(String path){
		this.path = path;
	}
}
