package main.util;

import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;

public class GCode {

	public static String[] parseAndCompress(File file) {
		try {
			FileReader reader = new FileReader(file);
			ArrayList<String> list = new ArrayList<>();
			while(reader.ready()) {
				String line = getNext(reader, list.size());
				if(line == null)break;
				list.add(line);
			}
			reader.close();
			return list.toArray(new String[0]);
		} catch (IOException e) {
			e.printStackTrace();
			return new String[0];
		}
	}

	private static String getNext(FileReader reader, int pos) throws IOException {
		while(reader.ready()) {
			String line = readLine(reader);
			if(line.startsWith(";~") || !line.startsWith(";") && !line.isBlank())return line;
		}
		return null;
	}

	private static String readLine(FileReader reader) throws IOException {
		StringBuilder builder = new StringBuilder();
		
		while(reader.ready()) {
			int c = reader.read();
			if(c == '\n')return builder.toString().trim();
			builder.append((char)c);
		}
		
		return builder.toString().trim();
	}

}
