import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import * as Application from "expo-application";

export async function checkAppVersion() {
  try {
    const currentVersion = Application.nativeApplicationVersion;

    if (!db) {
      console.warn("checkAppVersion: Firebase db not configured");
      return { forceUpdate: false, isOutdated: false, otaEnabled: false };
    }

    const snap = await getDoc(doc(db, "appConfig", "android"));

    if (!snap.exists()) {
      return { forceUpdate: false, isOutdated: false, otaEnabled: false };
    }

    const data = snap.data();

    return {
      forceUpdate: data.forceUpdate ?? false,
      otaEnabled: data.otaEnabled ?? false,
      updateMessage: data.updateMessage ?? "",
      latestVersion: data.latestVersion ?? currentVersion,
      isOutdated: currentVersion !== data.latestVersion,
    };
  } catch (error) {
    console.warn("checkAppVersion error:", error);
    return { forceUpdate: false, isOutdated: false, otaEnabled: false };
  }
}
