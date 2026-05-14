package main;

import java.io.FileWriter;
import java.io.IOException;
import java.time.LocalDateTime;

import webserver.WebRequest;
import webserver.WebRespons;
import websocket.WebSocket;

public class Debug {

	public static void unCatchException(Exception e) {
		FileWriter writer = null;
		try {
			writer = new FileWriter("data/debug/uncatch_exception_"+System.currentTimeMillis()+".log");
			writer.write("Time: "+getTime()+"\n");
			writer.write("Type: "+e.getClass().getName()+"\n");
			writer.write("Message: "+e.getMessage()+"\n");
			writer.write("In "+e.getStackTrace()[0].getClassName()+"\n");
			writer.write("Line: "+e.getStackTrace()[0].getLineNumber()+"\n");
			writer.flush();
		} catch (IOException e1) {
			//We dont know wich part failed. Go to safe mode and print it to console
			printUncatchException(e1);
		}finally{
			if(writer != null) {
				try {
					writer.close();
				} catch (IOException e1) {
					printUncatchException(e1);
				}
			}
		}
	}
	
	public static void web(WebRequest request, WebRespons respons) {
		respons.sendHeader("200 ok");
		respons.send("<!DOCTYPE html>"
				+ "<html>"
				+ "<head>"
				+ "<title>PrinterAdmin DEBUG view</title>"
				+ "<link rel=\"stylesheet\" href=\"css/debug.css\">"
				+ "<script src='js/debug.js'></script>"
				+ "</head>"
				+ "<body>"
				+ "<div id='main'>"
				+ "<h1>PrinterAdmin debug</h1>"
				+ "This report is maked when this page was generated. The puporse of this page is to see the state of the program"
				+ "<hr>");
				sendHead(respons, "Machine env");
				respons.send("<table>"
				+ "<tr>"
				+ "<th>OS Name</th>"
				+ "<td>"+System.getProperty("os.name")+"</td>"
				+ "</tr>"
				+ "<tr>"
				+ "<th>OS Version</th>"
				+ "<td>"+System.getProperty("os.version")+"</td>"
				+ "</tr>"
				+ "<tr>"
				+ "<th>OS User</th>"
				+ "<td>"+System.getProperty("user.name")+"</td>"
				+ "</tr>"
				+ "<tr>"
				+ "<th>Java version</th>"
				+ "<td>"+System.getProperty("java.version")+"</td>"
				+ "</tr>"
				+ "</table>");
		sendBottom(respons);
		sendHead(respons, "Software");
		respons.send("<table>"
				+ "<tr>"
				+ "<th>Version</th>"
				+ "<td>"+Main.VERSION+"</td>"
				+ "</tr>"
				+ "<tr>"
				+ "<th>Total thread active</th>"
				+ "<td>"+Thread.activeCount()+"</td>"
				+ "</tr>"
				+ "<tr>"
				+ "<th>Total memory used (KB)</th>"
				+ "<td>"+((Runtime.getRuntime().totalMemory() - Runtime.getRuntime().freeMemory()) / 1024)+"</td>"
				+ "</tr>"
				+ "</table>");
		sendBottom(respons);
		sendHead(respons, "Web Server");
		respons.send("<table>"
				+ "<tr>"
				+ "<th>Thread count</th>"
				+ "<td>"+PrinterWeb.threadCount()+"</td>"
				+ "</tr>");
		int[] querys = PrinterWeb.getThreadQuery();
		for(int i=0;i<querys.length;i++) {
			respons.send("<tr>"
					+ "<th>Thread query #"+i+"</td>"
					+ "<td>"+querys[i]+"</td>"
					+ "</tr>");
		}
		respons.send("</table>");
		sendBottom(respons);
		sendHead(respons, "WebSocket");
		respons.send("<table>"
				+ "<tr>"
				+ "<th>Connections</th>"
				+ "<td>"+Main.websocket.getConnections().size()+"</td>"
				+ "</tr>");
		WebSocket[] wc = Main.websocket.getConnections().toArray(new WebSocket[0]);
		for(int i=0;i<wc.length;i++) {
			respons.send("<tr>"
					+ "<th>Connection #"+i+"</th>"
					+ "<td>"+wc[i].getLocalSocketAddress().getHostString()+"</td>"
					+ "</tr>");
		}
		respons.send("</table>");
		sendBottom(respons);
		respons.send("</div>"
						+ "</body>"
				+ "</html>");
	}
	
	private static void sendBottom(WebRespons respons) {
		respons.send("</div></div>");
	}
	
	private static void sendHead(WebRespons respons, String name) {
		respons.send("<div class='container'>"
				+ "<div class='head'>"
				+ "<span class='icon closed'>&#8679;</span>"
				+ "<span class='icon open'>&#8681;</span>"
				+ "<span class='text'>"+name+"</span>"
				+ "</div>"
				+ "<div class='body'>");
	}

	private static void printUncatchException(IOException e1) {
		System.err.println("----------------");
		System.err.println("Time: "+getTime());
		System.err.println("Type: "+e1.getClass().getName());
		System.err.println("Message: "+e1.getMessage());
		System.err.println("In "+e1.getStackTrace()[0].getClassName());
		System.err.println("Line: "+e1.getStackTrace()[0].getLineNumber());
		System.err.println("----------------");
	}

	
	private static String getTime() {
		LocalDateTime time = LocalDateTime.now();
		
		return time.getHour()+":"+time.getMinute()+" "+time.getDayOfMonth()+"/"+time.getMonth().getValue()+"/"+time.getYear();
	}
}
