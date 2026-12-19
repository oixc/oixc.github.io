---
title: Roux
description: Second Block Front Slot
active: true
datasets: [roux_second_block_front_slot]
dataset_columns: [name, alg, stickering, corner_RDF, edge_RF, generator, corner_position, edge_position, description, corner_layer, edge_layer, corner_group, edge_group, move_count, alternative_alg, corner_orientation_clockwise_twist, edge_orientation_twist, corner_D_sticker
]
sorts:
    - name: name
      key: name
    - name: corner
      key: corner_rdf
    - name: edge
      key: edge_rf
    - name: corner_layer
      key: corner_layer
    - name: edge_layer
      key: edge_layer
    - name: moves
      key: move_count
    - name: corner group
      key: corner_group
    - name: edge group
      key: edge_group
filters:
    - name: name
      key: name
    - name: corner
      key: corner_rdf
    - name: edge
      key: edge_rf
    - name: corner_layer
      key: corner_layer
    - name: edge_layer
      key: edge_layer
    - name: moves
      key: move_count
    - name: corner group
      key: corner_group
    - name: edge group
      key: edge_group
---

Algorithms to solve the corner `RDF` and edge `RF` of the second block last slot. collected from [Kian Mansour](https://sites.google.com/view/kianroux/second-block) and [speedcube.db](https://www.speedcubedb.com/a/3x3/SBLS).
