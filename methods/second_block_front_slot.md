---
title: Roux Second Block Front Slot
description: Grouped second block front slot algorithms
layout: default
table:
  dataset: roux_second_block_front_slot
  row_groups: [corner_RDF, edge_RF]
  column_groups: [edge_orientation_twist]
  sort_keys:
    corner_RDF: [URF, RFU, FUR, FRD, DFR, RDF]
    edge_RF: [RF, FR, RU, UR, FU, UF, LU, UL, BU, UB]
    edge_orientation_twist: ["0", "1"]
  cell_fields: [alg]
---

{% include grouped_table.html config=page.table %}
