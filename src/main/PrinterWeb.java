package main;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileReader;
import java.io.IOException;

import ecmascript.EcmaArgument;
import ecmascript.EcmaException;
import ecmascript.EcmaFunction;
import ecmascript.EcmaObject;
import ecmascript.EcmaScript;
import ecmascript.EcmaValue;
import main.api.Api;
import main.util.MimeHelper;
import main.util.PathUtil;
import webserver.WebRequest;
import webserver.WebRespons;
import webserver.WebServer;
import webserver.WebServerConnectionException;

public class PrinterWeb {
	private static WebServer currentSever;
	
	public static void start() {
		for(int port=80;port<101;port++) {
			try {
				setup(new WebServer(port));
				System.out.println("Listen on port "+port);
				break;
			} catch (WebServerConnectionException e) {
				
			}
		}
	}
	
	private static void setup(WebServer server) {
		server.setThreadSize(4);
		server.onUnknownRequest((request, respons) -> {
			String path = request.getPath();
			if(path.startsWith("/api/")) {
				Api.handleRequest(request, respons);
				return;
			}
			
			if(path.equals("/index.html")) {
				mainpage(request, respons);
				return;
			}
			
			String truePath = PathUtil.compine("data/http", PathUtil.secure(path));
			File file = new File(truePath);
			if(file.exists()) {
				respons.addHeader("Content-Type", MimeHelper.getMime(path));
				respons.addHeader("Content-Length", file.length()+"");
				respons.sendHeader("200 OK");
				respons.sendFile(file);
			}else
				notfound(respons);
		});

		server.on("/image.png", PrinterWeb::pluginimage);
		
		if(Main.argument.debug)
			server.on("/debug.html", Debug::web);
		
		server.listen();
		currentSever = server;
	}
	
	private static void mainpage(WebRequest request, WebRespons respons) {
		File file = new File("data/mainweb.js");
		if(!file.exists()) {
			notfound(respons);
			return;
		}
		

		
		StringBuilder builder = new StringBuilder();
		
		EcmaScript script = new EcmaScript();
		
		try{
			script.createFunction("send", new EcmaFunction() {
				@Override
				protected Object callable(EcmaObject obj, EcmaArgument arg) throws EcmaException {
					builder.append(EcmaValue.toString(arg.get(0)));
					return null;
				}
			});
			
			script.createFunction("printerlist", new EcmaFunction() {
				@Override
				protected Object callable(EcmaObject obj, EcmaArgument arg) throws EcmaException {
					EcmaObject array = script.createArray();
					
					for(Printer printer : Main.printer) {
						EcmaObject o = script.createObject();
						o.Put("machine_type", printer.getMachineType());
						o.Put("firmware", printer.getFirmware());
						o.Put("uuid", printer.getUuid());
						o.Put("isPrinting", printer.isPrinting());
						array.Put(EcmaValue.toString(array.Get("length")), o);
					}
					
					return array;
				}
			});
			
			script.parse(new FileReader(file), "data/mainweb.js");
		} catch (EcmaException e) {
			System.err.println("----WebError----");
			System.err.println("File: "+script.getPath());
			System.err.println("Line: "+script.getLine());
			System.err.println("Message: "+e.getMessage());
			System.err.println("----");
		} catch (FileNotFoundException e) {
			e.printStackTrace();
		}
		
		try {
			script.close();
		} catch (IOException e) {
			e.printStackTrace();
		}
		
		
		if(builder.isEmpty()) {
			notfound(respons);
			return;
		}
		
		respons.addHeader("Content-Type", "text/html");
		respons.addHeader("Content-Length", builder.length()+"");
		respons.sendHeader("200");
		respons.send(builder.toString());
		/*
		ProgramData data = new ProgramData();
		data.root = file.getParent();
		
		try {
			Program program = new Program(data);
			
			Function func = new Function("send", (p, a) -> {
				builder.append(a[0].convertString(p));
				return null;
			});
			func.pushArgument("string", "str");
			program.put(func);
			
			program.put(new Function("printerlist", (p, a) -> {
				Array array = new Array();
				for(Printer printer : Main.printer) {
					RTLObject obj = program.getValue("HashMap").convertClass().newInstance(program, new RTLValue[0]);
					obj.pointer("machine_type").put(program, new RTLString(printer.getMachineType()));
					obj.pointer("firmware").put(program, new RTLString(printer.getFirmware()));
					obj.pointer("uuid").put(program, new RTLString(printer.getUuid()));
					array.add(program, new RTLObjectValue(obj));
				}
				return new RTLArray(array);
			}));
			
			program.run(file);
			respons.addHeader("Content-Type", "text/html");
			respons.addHeader("Content-Length", builder.length()+"");
			respons.sendHeader("200");
			respons.send(builder.toString());
		} catch (RTLException e) {
			Debug.unCatchException(e);
		}*/
	}

	private static void pluginimage(WebRequest request, WebRespons respons) {
		if(!request.hasGet("plugin") || !request.hasGet("url"))return;
		
		String plugin = request.get("plugin");
		String url    = request.get("url");

		if(!plugin.matches("^([a-zA-Z0-9]*)$")) {
			System.err.println("Invalid plugin name: "+plugin);
			return;
		}
		
		File file = new File("data/plugins/"+plugin);
		if(!file.exists() || !file.isDirectory()) {
			System.err.println("Unknown plugin: "+plugin);
			return;
		}
		
		file = new File(file, PathUtil.secure(url));
		if(!file.exists() || !file.isFile()) {
			System.err.println("Unknown plugin image: "+file.getAbsolutePath());
			return;
		}
		
		respons.addHeader("Content-Type", MimeHelper.getMime(request.getPath()));
		respons.addHeader("Content-Length", file.length()+"");
		respons.sendHeader("200 OK");
		respons.sendFile(file);
	}

	private static void notfound(WebRespons respons) {
		respons.sendHeader("404 not found");
		respons.send("<!DOCTYPE html><html><head><title>Not found</title></head><body><h3>The requested page was not found</h3></body></html>");
	}

	public static int threadCount() {
		return currentSever.getThreadSize();
	}

	public static int[] getThreadQuery() {
		return currentSever.getThreadQuery();
	}
}
