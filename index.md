---
title: Cube Algorithms
description: collection of algs
layout: default
---

{% for alg in site.algs %}
  {% if alg.active %}
  * [{{ alg.title }} - {{ alg.description }}]({{ alg.url }})
  {% endif %}    
{% endfor %}
