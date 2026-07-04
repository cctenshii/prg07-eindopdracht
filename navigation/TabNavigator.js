import React, {useContext} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {AppContext} from '../context/AppContext';

import MapScreen from "../screens/MapScreen";
import ListScreen from "../screens/ListScreen";
import SettingsScreen from "../screens/SettingsScreen";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
    const {theme} = useContext(AppContext);
    const isDark = theme === 'dark';

    return (
        <Tab.Navigator
            screenOptions={{
                tabBarHideOnKeyboard: true,
                tabBarStyle: {
                    backgroundColor: isDark ? '#2c2523' : '#F7F1EC', // Romig beige vs donker koffiebruin
                    borderTopColor: isDark ? '#3d3430' : '#E8DDD5',
                    height: 60,
                    paddingBottom: 8,
                },
                tabBarActiveTintColor: isDark ? '#E5C1A3' : '#B87D4B', // Warme melkthee kleur
                tabBarInactiveTintColor: isDark ? '#8A766F' : '#A3928C',
                headerStyle: {
                    backgroundColor: isDark ? '#2c2523' : '#F7F1EC',
                    elevation: 0,
                    shadowOpacity: 0,
                },
                headerTintColor: isDark ? '#F7F1EC' : '#4A3E3D',
                headerTitleStyle: {
                    fontWeight: '700',
                    fontSize: 18,
                }
            }}
        >
            <Tab.Screen name="Kaart" component={MapScreen}/>
            <Tab.Screen name="Hotspots" component={ListScreen}/>
            <Tab.Screen name="Instellingen" component={SettingsScreen}/>
        </Tab.Navigator>
    );
}