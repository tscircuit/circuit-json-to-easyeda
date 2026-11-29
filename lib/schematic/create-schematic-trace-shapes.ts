import type { CircuitJson } from "circuit-json"
import {
  EasyEdaJunction,
  type EasyEdaShape,
  EasyEdaWire,
} from "easyedats"
import { toEasyEdaPoint } from "../coordinates"
import { toEasyEdaShapeId } from "../element-id"
import type { CircuitJsonToEasyEdaDiagnostic } from "../types"
import { getTracePolylines } from "./get-trace-polylines"

type SchematicTraceElement = Extract<
  CircuitJson[number],
  { type: "schematic_trace" }
>

export function createSchematicTraceShapes(
  schematicTrace: SchematicTraceElement,
  diagnostics: CircuitJsonToEasyEdaDiagnostic[],
): EasyEdaShape[] {
  const polylines = getTracePolylines(schematicTrace.edges).map((polyline) =>
    polyline.map(toEasyEdaPoint),
  )
  if (polylines.length === 0) {
    diagnostics.push({
      code: "invalid-geometry",
      severity: "warning",
      message:
        "A schematic trace did not contain at least two connected points.",
      circuitElementType: schematicTrace.type,
      circuitElementId: schematicTrace.schematic_trace_id,
    })
    return []
  }

  const shapes: EasyEdaShape[] = []
  for (let index = 0; index < polylines.length; index += 1) {
    const points = polylines[index]!
    const wireId =
      polylines.length === 1
        ? toEasyEdaShapeId(schematicTrace.schematic_trace_id)
        : toEasyEdaShapeId(`${schematicTrace.schematic_trace_id}-${index + 1}`)
    shapes.push(
      new EasyEdaWire({
        fields: [
          points.map((point) => `${point.x} ${point.y}`).join(" "),
          "#008800",
          "1",
          "0",
          "none",
          wireId,
        ],
      }),
    )
  }

  const junctions = schematicTrace.junctions ?? []
  for (let jIndex = 0; jIndex < junctions.length; jIndex += 1) {
    const junctionPoint = toEasyEdaPoint(junctions[jIndex]!)
    shapes.push(
      new EasyEdaJunction({
        fields: [
          String(junctionPoint.x),
          String(junctionPoint.y),
          "2.5",
          "#CC0000",
          toEasyEdaShapeId(
            `${schematicTrace.schematic_trace_id}-junction-${jIndex + 1}`,
          ),
        ],
      }),
    )
  }

  return shapes
}
