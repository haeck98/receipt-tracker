import Constants from "expo-constants";
import { Platform } from "react-native";

type AppVariant = "prod" | "dev";

export function getBackendOrigin(): string {
  const extra = Constants.expoConfig!.extra!
  const variant = extra.variant as AppVariant;

  if (variant === "dev") {
    if (Platform.OS === "android" || Platform.OS === "ios") {
      return `http://${Constants.expoConfig!.hostUri!.split(":")[0]}:8080`
    } else if (Platform.OS === "web") {
      return `http://localhost:8080`
    } else {
      throw new Error("TODO: implement dev config")
    }
  } else {
    if (typeof extra.prodHost !== "string") {
      throw new Error("no host configured for prod")
    }

    return extra.prodHost;
  }
}

