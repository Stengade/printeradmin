package main.util;

public class MimeHelper {

	public static String getMime(String path) {
		int pos = path.lastIndexOf(".");
		String exe = path.substring(pos+1);
		
		switch(exe) {
			case "png":
				return "image/png";
			case "js":
				return "text/javascript ";
			case "css":
				return "text/css";
			case "html":
				return "text/html";
			default:
				System.out.println("Unknown file extension: "+exe);
				return "text/plain";
		}
	}

}
