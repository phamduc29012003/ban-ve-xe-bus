import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";
import { CompositeNavigationProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/HomeScreen";
import MyBookingsScreen from "../screens/MyBookingsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ChatScreen from "../screens/ChatScreen";
import BusStopListScreen from "../screens/BusStopListScreen";
import BusStopDetailScreen from "../screens/BusStopDetailScreen";
import BookingScreen from "../screens/BookingScreen";
import SetupScreen from "../screens/SetupScreen";
import { BottomTabParamList, RootStackParamList } from "../types";

type ProfileScreenNavigationProp = CompositeNavigationProp<
  StackNavigationProp<RootStackParamList, "Login">,
  BottomTabNavigationProp<BottomTabParamList, "ProfileTab">
>;

// Wrapper component để truyền navigation prop
const ProfileScreenWrapper = ({
  navigation,
}: {
  navigation: ProfileScreenNavigationProp;
}) => {
  return <ProfileScreen navigation={navigation} />;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === "HomeTab") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "BookingsTab") {
            iconName = focused ? "ticket" : "ticket-outline";
          } else if (route.name === "ChatTab") {
            iconName = focused ? "chatbubbles" : "chatbubbles-outline";
          } else if (route.name === "ProfileTab") {
            iconName = focused ? "person" : "person-outline";
          } else {
            iconName = "help-outline";
          }

          return <Ionicons name={iconName} size={22} color={color} />;
        },
        tabBarActiveTintColor: "#2196F3",
        tabBarInactiveTintColor: "#666",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#e0e0e0",
          paddingBottom: Platform.OS === "ios" ? 20 : 8,
          paddingTop: 8,
          height: Platform.OS === "ios" ? 85 : 70,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginTop: 2,
        },
        headerShown: false,
      })}>
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: "Trang chủ",
        }}
      />
      <Tab.Screen
        name="BookingsTab"
        component={MyBookingsScreen}
        options={{
          tabBarLabel: "Vé đã đặt",
        }}
      />
      <Tab.Screen
        name="ChatTab"
        component={ChatScreen}
        options={{
          tabBarLabel: "Trợ lý",
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreenWrapper}
        options={{
          tabBarLabel: "Hồ sơ",
        }}
      />
    </Tab.Navigator>
  );
}
