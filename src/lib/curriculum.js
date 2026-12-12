import data from "@/data/curriculum.json";
import { cacheLife } from "next/cache";
export async function getCurriculum() {
  "use cache";
  cacheLife("days");
  return data;
}
