import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/docker-run-to-docker-compose-converter", "DockerRunToDockerComposeConverter");
}

export default function DockerRunToDockerComposeConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/docker-run-to-docker-compose-converter" namespace="DockerRunToDockerComposeConverter" />
      {children}
      <ToolContent routePath="/docker-run-to-docker-compose-converter" />
    </>
  );
}
