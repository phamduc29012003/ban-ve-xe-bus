import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import BottomTabNavigator from "./BottomTabNavigator";
import BusStopListScreen from "../screens/BusStopListScreen";
import BusStopDetailScreen from "../screens/BusStopDetailScreen";
import BookingScreen from "../screens/BookingScreen";
import SetupScreen from "../screens/SetupScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ChatScreen from "../screens/ChatScreen";

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: "#2196F3",
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}>
        <Stack.Screen
          name="Home"
          component={BottomTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="BusStopList"
          component={BusStopListScreen}
          options={{ title: "Trạm Xe buýt" }}
        />
        <Stack.Screen
          name="BusStopDetail"
          component={BusStopDetailScreen}
          options={{ title: "Chi tiết Lịch trình" }}
        />
        <Stack.Screen
          name="Booking"
          component={BookingScreen}
          options={{ title: "Đặt Chỗ Ngồi" }}
        />
        <Stack.Screen
          name="Setup"
          component={SetupScreen}
          options={{ title: "Thiết lập & Cấu hình" }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Chat"
          component={ChatScreen}
          options={{ title: "Trợ lý Thông minh" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
