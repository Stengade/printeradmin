package main;

import java.net.InetSocketAddress;

import websocket.WebSocket;
import websocket.handshake.ClientHandshake;
import websocket.server.WebSocketServer;

public class PrinterSocket extends WebSocketServer{
	public PrinterSocket() {
		super(new InetSocketAddress(5000), 2);
	}
	
	public void broadcast(String message, String string) {
		if(string != null)message += " "+string;
		this.broadcast(message);
	}
	
	@Override
	public void onClose(WebSocket arg0, int arg1, String arg2, boolean arg3) {
		
	}

	@Override
	public void onError(WebSocket arg0, Exception arg1) {
		
	}

	@Override
	public void onMessage(WebSocket arg0, String arg1) {
		
	}

	@Override
	public void onOpen(WebSocket arg0, ClientHandshake arg1) {
		
	}

	@Override
	public void onStart() {
		if(Main.argument.debug)System.out.println("PrinterAdmin websocket started");
	}
}
