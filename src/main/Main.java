package main;

import java.util.ArrayList;
import java.util.List;

import arg.CLIArgument;
import arg.CLIArgumentException;
import gcode.GCodeParser;
import json.Json;
import main.plugin.AdminPlugin;

public class Main {
	public static final List<Printer> printer = new ArrayList<>();
	public static final PrinterSocket websocket = new PrinterSocket();
	public static final Argument argument = new Argument();
	public static final String VERSION = "V1.0.0T2";

	public static void main(String[] args) {
		try {
			CLIArgument.parse(args, argument);
		} catch (CLIArgumentException e) {
			System.err.println(e.getLocalizedMessage());
			return;
		}
		
		if(argument.debug) 
			System.out.println("The program start in debug mode. It only to debug set it back to non debug on produktion");
		AdminPlugin.init();
		//This program is a background worker. 
		//The web is the place to handle this program
		PrinterWeb.start();
		//WebSocket is a way to tell the client events has happend
		websocket.start();
		//Usb listener listen after usb there is connected to 3d printer
		UsbListener.start();
		//Tel the script it all up and running
		AdminPlugin.trigger_system("loaded");
	}

	public static Printer getPrinterByUUID(String uuid) {
		for(Printer printer : printer) {
			if(printer.getUuid().equals(uuid))return printer;
		}
		return null;
	}

/*	public static void startPrintQuery(String[] list) {
		if(!hasSelectedPrinter() || printquery != null)return;
		
		websocket.broadcast("PRINT_START");
		AdminPlugin.trigger_print_start();
		
		printquery = new Thread(() -> {
			while(PrinterQueryState.pointer < list.length) {
				String command = list[PrinterQueryState.pointer];
				PrinterQueryState.pointer++;
				if(command.startsWith(";~")) {
					command = command.substring(2).trim();
					int pos = command.indexOf(" ");
					if(pos == -1)continue;
					
					String com = command.substring(0, pos).trim();
					String val = command.substring(pos+1).trim();
					
					if(com.equals("trigger")) {
						PrinterQueryLib.call(val);
					}
					
					if(com.equals("label")) {
						//The best way will be to put it in garbage remove state.
						//But to give the script option to fetch state of the printer at this
						//point we do it here
						PrinterQueryState.labels.put(val, PrinterQueryState.pointer);
						PrinterQueryLib.onLabel(val);
					}
				}else {
					GCodeParser gcode = GCodeParser.parse(command);
					if(gcode.getCommand().equals("M73")) {
						currentPrintStatus = new PrintStatus(
							gcode.getAttribute("P"),
							gcode.getAttribute("R")
						);
						websocket.broadcast("PRINT_STATUS", Json.stringfy(currentPrintStatus));
					}
					if(!selectedPrinter.sendCommand(command)) {
						if(!selectedPrinter.isConnected())
							disconnectPrinter();
						break;
					}
				}
			}
			websocket.broadcast("PRINT_END");
			AdminPlugin.trigger_printer_end();
			printquery = null;
		});
		
		printquery.start();
	}*/
}
