package main.api;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

import com.fazecast.jSerialComm.SerialPort;
import com.fazecast.jSerialComm.SerialPortInvalidPortException;

import json.Json;
import main.Main;
import main.Printer;
import main.exceptions.ApiException;
import main.util.GCode;
import main.util.PathUtil;
import main.util.PrinterQueryState;
import main.web.WebGUI;
import printer3d.OpenPrinter3DException;
import printer3d.Printer3D;
import webserver.WebRequest;
import webserver.WebRespons;

public class Api {
	private static void gui(WebRequest request, WebRespons respons) {
		send(respons, WebGUI.getGUI());
	}
	
	
	private static void printfile(WebRequest request, WebRespons respons) throws ApiException {
		if(!request.hasPost("file"))
			throw new ApiException("Missing file");
		
		if(!request.hasPost("uuid"))
			throw new ApiException("Missing printer uuid");
		
		File file = new File(PathUtil.compine("data/path", PathUtil.secure(request.post("file"))));
		if(!file.exists() || !file.isFile())
			throw new ApiException("Unknown file");
		
		Printer printer =  Main.getPrinterByUUID(request.post("uuid"));
		if(printer == null)
			throw new ApiException("Unknown printer");

		printer.startPrintJob(file);

		send(respons, new ApiOkay());
	}
	
	/*
	private static void autoHome(WebRequest request, WebRespons respons) throws ApiException {
		if(!Main.hasSelectedPrinter())
			throw new ApiException("No printer is selected");
		
		Printer3D printer = Main.getSelectedPrinter();
		printer.displayText("Auto home command send by host");
		boolean result = printer.autoHome(true);
		if(!result)Main.disconnectPrinter();
		printer.displayText("Auto home done");
		send(respons, new ApiOkay());
	}*/
	
	/*
	private static void disconnectPrinter(WebRequest request, WebRespons respons) throws ApiException {
		if(!Main.hasSelectedPrinter())
			throw new ApiException("No printer was selected");
		
		Main.disconnectPrinter();
		send(respons, new ApiOkay());
	}*/
	
	private static void renamePath(WebRequest request, WebRespons respons) throws ApiException {
		if(!request.hasPost("name"))
			throw new ApiException("Missing name");
		
		if(!request.hasPost("newname"))
			throw new ApiException("Missing new name");
		
		
		File org = new File(PathUtil.compine("data/path", PathUtil.secure(request.post("name"))));
		if(!org.exists())
			throw new ApiException("Unknown path");
		
		String newname = request.post("newname");
		
		if(org.isDirectory() && !newname.matches("^([a-zA-Z0-9]*)$") || org.isFile() && !newname.matches("^([a-zA-Z0-9]*?)\\.gcode$"))
			throw new ApiException("Invalid name");
		
		File newfile = new File(PathUtil.compine("data/path", PathUtil.secure(request.post("newname"))));
		if(!org.renameTo(newfile))
			throw new ApiException("Failed to rename");
		

		Main.websocket.broadcast(Json.stringfy(new ApiDirUpdate(request.post("path"))));
		send(respons, new ApiOkay());
	}
	
	private static void pathDelete(WebRequest request, WebRespons respons) throws ApiException {
		if(!request.hasPost("path"))
			throw new ApiException("Missing path");
		
		File file = new File(PathUtil.compine("data/path", PathUtil.secure(request.post("path"))));
		
		if(!file.exists()) 
			throw new ApiException("Unknown path");
		
		//if it is dir and it is not empty avoid
		if(file.isDirectory() && file.list().length != 0)
			throw new ApiException("The directory is not empty");
		
		if(!file.delete())
			throw new ApiException("Failed to delete the directory");
		
		String np = request.post("path");
		if(np.endsWith("/"))
			np = np.substring(0, np.length()-1);
		
		np = np.substring(0, np.lastIndexOf("/")+1);
		
		Main.websocket.broadcast(Json.stringfy(new ApiDirUpdate(np)));
		send(respons, new ApiOkay());
	}
	
	private static void upload(WebRequest request, WebRespons respons) throws ApiException {
		if(!request.hasPost("path"))
			throw new ApiException("Missing path");
		
		if(!request.hasPost("file")) 
			throw new ApiException("Missing file");
		
		File temp = new File(request.post("file"));
		if(!temp.exists())
			throw new ApiException("Missing file");

		File path = new File(PathUtil.compine("data/path", PathUtil.secure(request.post("path"))));
		if(!path.exists() || !path.isDirectory())
			throw new ApiException("Invalid path");
		
		File dest = new File(path, System.currentTimeMillis()+".gcode");
		
		try {
			Files.move(temp.toPath(), dest.toPath(), StandardCopyOption.REPLACE_EXISTING);
		} catch (IOException e) {
			throw new ApiException(e.getMessage());
		}
		
		temp.delete();
		send(respons, new ApiOkay());
		Main.websocket.broadcast(Json.stringfy(new ApiDirUpdate(request.post("path"))));
	}
	
	private static void pathCreate(WebRequest request, WebRespons respons) throws ApiException {
		if(!request.hasPost("path"))
			throw new ApiException("Missing path");
		
		if(!request.hasPost("name"))
			throw new ApiException("Missing name");
		
		String path = request.post("path");
		String name = request.post("name");
		
		if(!name.matches("^([a-zA-Z0-9]*?)$"))
			throw new ApiException("Invalid directory name");
		
		
		
		File dir = new File(PathUtil.compine("data/path", PathUtil.secure(path)));
		if(!dir.exists() || !dir.isDirectory())
			throw new ApiException("Invalid path");
		
		//just to be sure
		File test = new File(dir, name);
		if(test.exists()) 
			throw new ApiException("Path allready exists");
		
		if(!test.mkdir()) 
			throw new ApiException("Failed to create directory");
		
		send(respons, new ApiOkay());
		Main.websocket.broadcast(Json.stringfy(new ApiDirUpdate(request.post("path"))));
	}
	
	private static void path(WebRequest request, WebRespons respons) throws ApiException {
		if(!request.hasPost("path")) 
			throw new ApiException("Missing path");
		
		File path = new File(PathUtil.compine("data/path", PathUtil.secure(request.post("path"))));
		if(!path.exists() || !path.isDirectory()) 
			throw new ApiException("Unknown path");

		send(respons, new ApiPath(path.list()));
	}

	private static void send(WebRespons respons, Object result) {
		String val = Json.stringfy(result);
		respons.addHeader("Content-Type", "application/json");
		respons.addHeader("Content-Length", val.length()+"");
		respons.sendHeader("200 OK");
		respons.send(val);
	}

	public static void handleRequest(WebRequest request, WebRespons respons) {
		try {
			switch(request.getPath()) {
				case "/api/path.json":
					path(request, respons);
				break;
				case "/api/path_create.json":
					pathCreate(request, respons);
				break;
				case "/api/upload.json":
					upload(request, respons);
				break;
				case "/api/path_delete.json":
					pathDelete(request,  respons);
				break;
				case "/api/path_rename.json":
					renamePath(request, respons);
				break;
				case "/api/autohome.json":
					//autoHome(request, respons);
				break;
				case "/api/printfile.json":
					printfile(request, respons);
				break;
				case "/api/gui.json":
					gui(request, respons);
				break;
				default:
					throw new ApiException("Unknown api path: "+request.getPath());
			}
		}catch(ApiException e) {
			send(respons, new ApiFail(e.getMessage()));
		}
	}
}
