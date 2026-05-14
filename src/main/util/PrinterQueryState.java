package main.util;

import java.util.HashMap;

public class PrinterQueryState {
	public int pointer = 0;
	public HashMap<String, Integer> labels = new HashMap<>();

	public void reset() {
		this.pointer = 0;
		this.labels = new HashMap<>();
	}
}
