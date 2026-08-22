import React, {useContext} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {AppContext} from '../context/AppContext';
import {getText} from '../i18n/translations';

import MapScreen from '../screens/MapScreen';
import ListScreen from '../screens/ListScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
    const {theme, language} = useContext(AppContext);
    const isDark = theme === 'dark';
    const strings = {
        map: getText(language, 'map'),
        hotspots: getText(language, 'hotspots'),
        settings: getText(language, 'settings')
    };

    return (
        <Tab.Navigator
            id="mainTabNavigator"
            screenOptions={{
                tabBarHideOnKeyboard: true,
                tabBarStyle: {
                    backgroundColor: isDark ? '#2c2523' : '#F7F1EC',
                    borderTopColor: isDark ? '#3d3430' : '#E8DDD5',
                    height: 60,
                    paddingBottom: 8,
                },
                tabBarActiveTintColor: isDark ? '#E5C1A3' : '#B87D4B',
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
            <Tab.Screen name={strings.map} component={MapScreen}/>
            <Tab.Screen name={strings.hotspots} component={ListScreen}/>
            <Tab.Screen name={strings.settings} component={SettingsScreen}/>
        </Tab.Navigator>
    );
}