import knight from "@/assets/knight.png.asset.json";
import princess from "@/assets/princess.png.asset.json";
import wizard from "@/assets/wizard.png.asset.json";
import { characterById, type CharacterId } from "@/lib/characters";
import { itemById, PIXEL_PALETTE, type Item, type Slot } from "@/lib/items";
import { cn } from "@/lib/utils";
import { Mascot } from "./Mascot";
const images = { knight, princess, wizard };
export function PixelItem({ item, className }: { item: Item; className?: string }) {
  if (!item.art) return <span className={cn("text-3xl",className)} aria-hidden>{item.slot === "frame" ? (item.id === "frame-fire" ? "🔥" : item.id === "frame-ice" ? "❄️" : "✨") : "🦉"}</span>;
  const width = Math.max(...item.art.map(row => row.length));
  return <svg aria-hidden viewBox={`0 0 ${width} ${item.art.length}`} className={cn("pixel-art size-12",className)} shapeRendering="crispEdges">{item.art.flatMap((row,y) => [...row].map((color,x) => color === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PIXEL_PALETTE[color] ?? "transparent"}/>))}</svg>;
}
export function CharacterSprite({ character, equipped, className }: { character: CharacterId; equipped?: Record<Slot,string|null>; className?: string }) {
  const hat = itemById(equipped?.hat); const cape = itemById(equipped?.cape); const tool = itemById(equipped?.tool); const pet = itemById(equipped?.pet); const frame = equipped?.frame;
  return <div className={cn("sprite-stage", frame === "frame-fire" && "sprite-fire", frame === "frame-ice" && "sprite-ice", frame === "frame-firefly" && "sprite-firefly",className)} role="img" aria-label={`${characterById(character).name}${equipped ? ", trang phục đang xem" : ""}`}>
    {cape && <PixelItem item={cape} className="sprite-cape"/>}
    <img src={images[character].url} alt="" width="240" height="300" className="pixel-art relative z-10 h-full w-full object-contain"/>
    {hat && <PixelItem item={hat} className="sprite-hat"/>}
    {tool && <PixelItem item={tool} className={tool.aboveHead ? "sprite-halo" : "sprite-tool"}/>}
    {pet && (pet.id === "pet-owl" ? <Mascot decorative mood="happy" className="sprite-pet"/> : <PixelItem item={pet} className="sprite-pet"/>)}
  </div>;
}
