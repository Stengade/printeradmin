package main.api;

public class ApiFail {
	public boolean isOkay = false;
	public String message;
	
	public ApiFail(String message) {
		this.message = message;
	}
}
