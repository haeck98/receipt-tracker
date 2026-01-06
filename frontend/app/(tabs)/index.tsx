import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {requestMediaLibraryPermissionsAsync, launchImageLibraryAsync, ImagePickerAsset, launchCameraAsync, requestCameraPermissionsAsync} from "expo-image-picker"
import { useState } from "react";
import { ThemedFormView } from "@/components/themed-form-view";
import Constants from "expo-constants";
import { ThemedButton } from "@/components/themed-button";
import { getBackendOrigin } from "@/constants/config";

export default function AnalyzeScreen() {
  const [image, setImage] = useState<ImagePickerAsset | undefined>()
  const [jsonResp, setJsonResp] = useState<string | undefined>()
  const [loading, setLoading] = useState<boolean>(false)
  const [currentRequestController, setCurrentRequestController] = useState<AbortController | undefined>(undefined)

  const analyzeImage = async (image: ImagePickerAsset) => {
    if (!image) return

    setLoading(true)
    setJsonResp(undefined)

    let controller = undefined;
    try {
      const backendOrigin = getBackendOrigin();

      // Convert file to blob
      const response = await fetch(image.uri);
      const blob = await response.blob();

      if (currentRequestController) {
        currentRequestController.abort()
      }

      controller = new AbortController()
      setCurrentRequestController(controller)

      const result = await fetch(`${backendOrigin}/api/analyze/receipt`, {
        signal: controller.signal,
        method: "POST",
        headers: {
          'Content-Type': image.mimeType!, // Important for binary
          'Content-Disposition': `attachment; filename="${image.fileName!}"`, // Optional
        },
        body: blob,
      })

      const jsonResp = await result.text()

      setJsonResp(jsonResp)
    } catch(e) {
      console.error(e)
      Alert.alert("There was an error")
    } finally {
      setLoading(false)
    }
  }

  const openImagePicker = async () => {
    const permission = await requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert("Error")
      return
    } 

    const result = await launchImageLibraryAsync()
    const image = result.assets?.[0];
    setImage(image)

    if (image) {
      analyzeImage(image)
    }
  }

  const openCamera = async () => {
    const permission = await requestCameraPermissionsAsync()
    if (!permission.granted) {
      Alert.alert("Error")
      return
    } 

    const result = await launchCameraAsync()
    const image = result.assets?.[0];
    setImage(image)

    if (image) {
      analyzeImage(image)
    }
  }

  return (
    <ThemedFormView
      containerStyle={{
        gap: 10
      }}
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Welcome!</ThemedText>
      </ThemedView>

      {!loading ?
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
      : undefined
      }

      <ThemedView
        style={{minHeight: 300, maxHeight: 400, flex: 1, justifyContent: "center", alignItems: "center"}}
      >
        {image ?
          <Image height={200} src={image.uri} style={{flex: 1, width: "100%", resizeMode: "contain"}}/>
          :
          <ThemedText>
            Select an image!
          </ThemedText>
        }
        
      </ThemedView>

      {loading ?
        <ActivityIndicator size="large" color="#007AFF" />
        : undefined
      }

      <ThemedView
        // style={{maxHeight: 100}}
      >
      {jsonResp ? <ThemedText>{jsonResp}</ThemedText> : undefined}
      </ThemedView>

    </ThemedFormView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    padding: 10
  },
});
