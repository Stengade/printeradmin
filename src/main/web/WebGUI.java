package main.web;

import java.util.ArrayList;
import main.api.ApiMainLabelList;

public class WebGUI {
	private static int current_id = 1;
	private static ArrayList<GUIMainLabel> mainlabels = new ArrayList<>();
	
	public static String createID() {
		return "#"+(current_id++);
	}

	public static void addMainLabel(GUIMainLabel label) {
		mainlabels.add(label);
	}

	public static ApiMainLabelList getGUI() {
		LabelData[] array = new LabelData[mainlabels.size()];
		for(int i=0;i<mainlabels.size();i++)array[i] = mainlabels.get(i).getData();
		return new ApiMainLabelList(array);
	}

	public static void removeMainLabel(String id) {
		int index = getMainLabelIndex(id);
		if(index != -1)mainlabels.remove(index);
	}

	private static int getMainLabelIndex(String id) {
		for(int i=0;i<mainlabels.size();i++) {
			if(mainlabels.get(i).getId().equals(id))return i;
		}
		return -1;
	}
}
