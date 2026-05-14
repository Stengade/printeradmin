package main.util;

import java.util.ArrayList;

public class PathUtil {
	/**
	 * Secure the path to be sure it dont harm 
	 * Example '/f/../../' will return '/'
	 * @param path The path you want to secure
	 * @return The secure path
	 */
	public static String secure(String path) {
		ArrayList<String> buffer = new ArrayList<String>();
		if(path.startsWith("/"))path = path.substring(1);
		String[] p = path.split("/");
		for(int i=0;i<p.length;i++) {
			if(p[i].equals("."))continue;
			if(p[i].equals("..")) {
				if(buffer.isEmpty())return "/";
				buffer.removeLast();
				continue;
			}
			buffer.add(p[i]);
		}
		
		return doStringJoin("/", buffer.toArray(new String[0]));
	}

	private static String doStringJoin(String clue, String[] array) {
		if(array.length == 0)return "";
		
		StringBuilder builder = new StringBuilder();
		builder.append(array[0]);
		for(int i=1;i<array.length;i++) {
			builder.append(clue);
			builder.append(array[i]);
		}
		return builder.toString();
	}

	public static String compine(String first, String last) {
		if(!first.endsWith("/"))first += "/";
		if(last.startsWith("/"))last = last.substring(1);
		return first+last;
	}

}
