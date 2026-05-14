package main.util;

import json.Json;
import main.Main;
import main.Printer;
import main.api.ApiPrintStart;
import main.api.ApiPrintStop;

public class PrintJob {
	private boolean isPrinting = false;
	private Printer printer;
	
	public PrintJob(Printer printer) {
		this.printer = printer;
	}

	public boolean isPrinting() {
		return this.isPrinting;
	}

	public void startJob(String[] job) {
		this.isPrinting = true;
		Main.websocket.broadcast(Json.stringfy(new ApiPrintStart(this.printer)));
		new Thread(() -> {
			PrinterQueryState state = new PrinterQueryState();
			
			while(state.pointer < job.length) {
				System.out.println(job[state.pointer]);
				if(!printer.sendCommand(job[state.pointer]))break;
				state.pointer++;
			}
			
			isPrinting = false;
			Main.websocket.broadcast(Json.stringfy(new ApiPrintStop(this.printer)));
		}).start();
	}

}
