package main;

import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;

import main.util.PrintJob;
import printer3d.Printer3D;

public class Printer {
	private Printer3D printer;
	private PrintJob query = new PrintJob(this);

	public Printer(Printer3D printer) {
		this.printer = printer;
	}

	public String getMachineType() {
		return this.printer.getMachineType();
	}
	
	public String getFirmware() {
		return this.printer.getFirmwareName();
	}
	
	public String getUuid() {
		return this.printer.getUuid();
	}

	public String getPortName() {
		return this.printer.getPortName();
	}

	public boolean ping() {
		return this.printer.sendCommand("M105");
	}

	public void startPrintJob(File file) {
		if(this.query.isPrinting())
			return;
		
		this.query.startJob(compressJob(file));
	}
	
	public boolean sendCommand(String str) {
		return this.printer.sendCommand(str);
	}

	private String[] compressJob(File file) {
		try(FileReader reader = new FileReader(file)){
			ArrayList<String> lines = new ArrayList<>();
			while(true) {
				StringBuilder lineBuffer = new StringBuilder();
				boolean isLast = false;
				while(true) {
					int c = reader.read();
					if(c == '\n')break;
					if(c == -1) {
						isLast = true;
						break;
					}
					
					lineBuffer.append((char)c);
				}
				
				String line = lineBuffer.toString().trim();
				if(line.isEmpty() || line.startsWith(";")) {
					if(isLast)break;
					continue;
				}

				lines.add(line);
				if(isLast)break;
			}
			return lines.toArray(new String[0]);
		} catch (IOException e) {
			Debug.unCatchException(e);
		}
		return new String[0];
	}

	public boolean isPrinting() {
		return this.query.isPrinting();
	}
}
