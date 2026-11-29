import { expect, test } from "bun:test"
import { EasyEdaJunction, EasyEdaWire } from "easyedats"
import { convertCircuitJsonToEasyEda } from "lib"

test("splits T-branch schematic traces into separate EasyEDA wires without diagonal shorts and emits junctions", () => {
  const result = convertCircuitJsonToEasyEda({
    kind: "schematic",
    title: "Branches",
    circuitJson: [
      {
        type: "schematic_trace",
        schematic_trace_id: "st_branch",
        source_trace_id: "src_branch",
        edges: [
          { from: { x: 0, y: 0 }, to: { x: 5, y: 0 } },
          { from: { x: 5, y: 0 }, to: { x: 5, y: 5 } },
          { from: { x: 5, y: 0 }, to: { x: 10, y: 0 } },
        ],
        junctions: [{ x: 5, y: 0 }],
      },
      {
        type: "schematic_trace",
        schematic_trace_id: "st_reversed",
        source_trace_id: "src_reversed",
        edges: [
          { from: { x: 2.5, y: 0 }, to: { x: 5, y: 0 } },
          { from: { x: 5, y: -2 }, to: { x: 5, y: 0 } },
        ],
        junctions: [],
      },
    ],
  })

  const shapes = result.easyEdaDocument.shapes
  const wires = shapes.filter(
    (shape): shape is EasyEdaWire => shape instanceof EasyEdaWire,
  )
  const junctions = shapes.filter(
    (shape): shape is EasyEdaJunction => shape instanceof EasyEdaJunction,
  )

  expect(wires).toHaveLength(3)
  expect(junctions).toHaveLength(1)
  expect(wires[2]?.fields[0]?.split(" ")).toHaveLength(6)
})
