package main.api;

import main.Printer;

public class ApiPrintStop {
	public String type = "PRINT_STOP";
	public String uuid;

	public ApiPrintStop(Printer printer) {
		this.uuid = printer.getUuid();
	}
}
