package main.web;

import json.Json;
import main.Main;

public class GUIMainLabel {
	private LabelData data;
	
	public GUIMainLabel(String id, String color, String image, String text) {
		this.data = new LabelData(id, color, image, text);
		Main.websocket.broadcast("MAIN_LABEL_CREATE", Json.stringfy(this.data));
	}

	public String getId() {
		return this.data.id;
	}

	public String getImage() {
		return this.data.image;
	}

	public String getText() {
		return this.data.text;
	}

	public String getColor() {
		return this.data.color;
	}

	public void setColor(String color) {
		this.data.color = color;
		this.update();
	}

	public void setText(String txt) {
		this.data.text = txt;
		this.update();
	}

	public void setImage(String imageUrl) {
		this.data.image = imageUrl;
		this.update();
	}

	private void update() {
		Main.websocket.broadcast("MAIN_LABEL_UPDATE", Json.stringfy(this.data));
	}

	public void remove() {
		Main.websocket.broadcast("MAIN_LABELREMOVE", Json.stringfy(this.data));
	}

	public LabelData getData() {
		return this.data;
	}

}
