import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type RoomsStackParamList = {
  RoomsList: undefined;
  RoomDetail: { slug: string };
  BookStay: { slug: string };
};

export type RootTabParamList = {
  Home: undefined;
  Explore: NavigatorScreenParams<RoomsStackParamList>;
  Bookings: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<RootTabParamList>;
  Login: undefined;
  Register: undefined;
};

export type ExploreProps<T extends keyof RoomsStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<RoomsStackParamList, T>,
  BottomTabScreenProps<RootTabParamList, 'Explore'>
>;

export type RootTabProps<T extends keyof RootTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<RootTabParamList, T>,
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;
