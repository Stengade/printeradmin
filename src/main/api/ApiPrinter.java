package main.api;

import main.PrintStatus;
import main.Printer;

public class ApiPrinter{
	public String type;
	public String machine_type;
	public String firmware_name;
	public String uuid;
	public boolean isPrinting;
	public PrintStatus printStatus;
	
	public ApiPrinter(String type, Printer printer) {
		this.type = type;
		this.machine_type = printer.getMachineType();
		this.firmware_name = printer.getFirmware();
		this.uuid = printer.getUuid();
		/*Printer3D printer = Main.getSelectedPrinter();
		this.isPrinting = Main.hasPrintJob();
		this.printStatus = Main.currentPrintStatus;*/
	}
}
