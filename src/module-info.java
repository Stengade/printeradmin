module PrinterAdmin {
	requires com.fazecast.jSerialComm;
	requires webserver;
	requires Json;
	requires Printer3D;
	requires GCodeParser;
	requires java.sql;
	requires WebSocket;
	requires CLIArgument;
	requires ecmascript;
	
	opens main.api;
	opens main.web;
	opens main;
}