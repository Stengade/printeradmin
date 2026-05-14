package main;

import java.util.List;

import com.fazecast.jSerialComm.SerialPort;

import json.Json;
import main.api.ApiPrinter;
import printer3d.OpenPrinter3DException;
import printer3d.Printer3D;

public class UsbListener {
	/**
	 * Start a thread to listen after new 3D printer
	 */
	public static void start() {
		new Thread(UsbListener::listen).start();
	}
	
	private static void listen() {
		while(true) {
			pingList();
			fetchList();
			if(!sleep(5))return;
		}
	}

	private static void pingList() {
		int i = 0;
		List<Printer> list = Main.printer;
		while(i<list.size()) {
			Printer current = list.get(i);
			if(current.isPrinting()) {
				i++;
				continue;
			}
			
			if(!current.ping()) {
				Main.websocket.broadcast(Json.stringfy(new ApiPrinter("PRINTER_DISCONNECT", current)));
				list.remove(i);
				continue;
			}
			
			i++;
		}
	}

	/**
	 * Sleep the current thread
	 * @param i The second the thread need to be sleeped
	 */
	private static boolean sleep(int i) {
		try {
			Thread.sleep(i * 1000L);
			return true;
		} catch (InterruptedException e) {
			Debug.unCatchException(e);
			return false;
		}
	}

	private static void fetchList() {
		for(SerialPort port : SerialPort.getCommPorts()) {
			if(isConnected(port))continue;
			try {
				Printer printer = new Printer(Printer3D.open(port));
				Main.websocket.broadcast(Json.stringfy(new ApiPrinter("PRINTER_CONNECTED", printer)));
				Main.printer.add(printer);
			} catch (OpenPrinter3DException e) {
				//As we only want to se if this is a 3d printer wee dont do anything here!
			}
		}
	}

	private static boolean isConnected(SerialPort port) {
		for(Printer printer : Main.printer) {
			if(printer.getPortName().equals(port.getSystemPortName()))return true;
		}
		return false;
	}
}
