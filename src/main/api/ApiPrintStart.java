package main.api;

import main.Printer;

public class ApiPrintStart {
	public String type = "PRINT_START";
	public String uuid;
	
	public ApiPrintStart(Printer printer) {
		this.uuid = printer.getUuid();
	}
}
