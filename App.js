import React from 'react';
import {NavigationContainer} from "@react-navigation/native";
import {enableScreens} from 'react-native-screens';
import {AppProvider} from './context/AppContext';
import TabNavigator from './navigation/TabNavigator';

enableScreens(false);

export default function App() {
    return (
        <AppProvider>
            <NavigationContainer>
                <TabNavigator/>
            </NavigationContainer>
        </AppProvider>
    );
}