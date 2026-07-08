import type { RocketId } from "../types";

export interface RocketDesign {
  id: RocketId;
  displayName: string;
  shortName: string;
  requiredStars: number;
  bodyStart: string;
  bodyEnd: string;
  finColor: string;
  noseColor: string;
}

export const ROCKETS: RocketDesign[] = [
  {
    id: "basic",
    displayName: "Basic Rocket",
    shortName: "Basic",
    requiredStars: 0,
    bodyStart: "#ffffff",
    bodyEnd: "#c7dce9",
    finColor: "#ff6b5c",
    noseColor: "#0d3861"
  },
  {
    id: "red",
    displayName: "Red Rocket",
    shortName: "Red",
    requiredStars: 15,
    bodyStart: "#ff5c57",
    bodyEnd: "#c7141f",
    finColor: "#ffd63d",
    noseColor: "#85080f"
  },
  {
    id: "blue",
    displayName: "Blue Rocket",
    shortName: "Blue",
    requiredStars: 40,
    bodyStart: "#47b3ff",
    bodyEnd: "#1a3db8",
    finColor: "#5ce0a8",
    noseColor: "#0a246b"
  },
  {
    id: "gold",
    displayName: "Gold Rocket",
    shortName: "Gold",
    requiredStars: 80,
    bodyStart: "#ffdb40",
    bodyEnd: "#fa871a",
    finColor: "#8063f5",
    noseColor: "#b8630a"
  }
];

export const getRocket = (id: RocketId): RocketDesign =>
  ROCKETS.find((rocket) => rocket.id === id) ?? ROCKETS[0];

export const isRocketId = (value: unknown): value is RocketId =>
  typeof value === "string" && ROCKETS.some((rocket) => rocket.id === value);
