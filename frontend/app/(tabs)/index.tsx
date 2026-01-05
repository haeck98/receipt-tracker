import { Alert, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {requestMediaLibraryPermissionsAsync, launchImageLibraryAsync, ImagePickerAsset, launchCameraAsync, requestCameraPermissionsAsync} from "expo-image-picker"
import { useState } from "react";
import { ThemedFormView } from "@/components/themed-form-view";
import Constants from "expo-constants";
import { ThemedButton } from "@/components/themed-button";

export default function AnalyzeScreen() {
  const [image, setImage] = useState<ImagePickerAsset | undefined>()
  const [jsonResp, setJsonResp] = useState<string | undefined>()

  const openImagePicker = async () => {
    const permission = await requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert("Error")
      return
    } 

    const result = await launchImageLibraryAsync()
    setImage(result.assets?.[0])
  }

  const openCamera = async () => {
    const permission = await requestCameraPermissionsAsync()
    if (!permission.granted) {
      Alert.alert("Error")
      return
    } 

    const result = await launchCameraAsync()
    setImage(result.assets?.[0])
  }

  const analyzeImage = async () => {
    if (!image) return

    // Convert file to blob
    const response = await fetch(image.uri);
    const blob = await response.blob();

    const uri = `http://${Constants.expoConfig?.hostUri?.split(':').shift()}:8080`;

    const result = await fetch(`${uri}/api/analyze/receipt`, {
      method: "POST",
      headers: {
        'Content-Type': image.mimeType!, // Important for binary
        'Content-Disposition': `attachment; filename="${image.fileName!}"`, // Optional
      },
      body: blob,
    })

    const jsonResp = await result.text()

    console.log(jsonResp)
    setJsonResp(jsonResp)
  }

  return (
    <ThemedFormView
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Welcome!</ThemedText>
      </ThemedView>

      <ThemedView style={{padding: 10, flexDirection: "row", gap: 10}}>
        <ThemedButton
          title="Select Image"
          type="primary"
          onPress={openImagePicker}
        />

        <ThemedButton
          icon="camera.fill"
          type="primary"
          title="Take Image"
          onPress={openCamera}
        />
      </ThemedView>

      <ThemedView
        style={{minHeight: 200, flex: 1, justifyContent: "center", alignItems: "center"}}
      >
        {image ?
          <Image height={200} src={image.uri} style={{flex: 1, width: "100%", resizeMode: "contain"}}/>
          :
          <ThemedText>
            Select an image!
          </ThemedText>
        }
      </ThemedView>

      {image ? <>
        <ThemedButton
          title="Upload"
          onPress={analyzeImage}
        >
        </ThemedButton>
      </> : undefined}

      {jsonResp ? <ThemedText>{jsonResp}</ThemedText> : undefined}

    </ThemedFormView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    padding: 10
  },
});
