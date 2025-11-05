const svg = d3.select("#chart");
const width = +svg.attr("width");
const height = +svg.attr("height");
const margin = { top: 40, right: 40, bottom: 50, left: 60 };

Promise.all([
  d3.csv("points.csv", (d) => ({ year: +d.year, points_avg: +d.points_avg })),
  d3.csv("nba_rule_changes.csv", (d) => ({
    year: +d.year,
    rule: d.rule,
    outcome: d.outcome,
  })),
]).then(([pointsData, ruleData]) => {
  // Scales
  const x = d3
    .scaleLinear()
    .domain(d3.extent(pointsData, (d) => d.year))
    .range([margin.left, width - margin.right]);

  console.log(ruleData);

  const y = d3
    .scaleLinear()
    .domain([
      d3.min(pointsData, (d) => d.points_avg) - 5,
      d3.max(pointsData, (d) => d.points_avg) + 5,
    ])
    .range([height - margin.bottom, margin.top]);

  // Axes
  svg
    .append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).tickFormat(d3.format("d")));

  svg
    .append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  // Line path
  const line = d3
    .line()
    .x((d) => x(d.year))
    .y((d) => y(d.points_avg))
    .curve(d3.curveMonotoneX);

  svg
    .append("path")
    .datum(pointsData)
    .attr("fill", "none")
    .attr("stroke", "steelblue")
    .attr("stroke-width", 2.5)
    .attr("d", line);

  // Tooltip setup
  const tooltip = d3.select("#tooltip");

  // Rule change dots
  svg
    .selectAll(".rule-dot")
    .data(ruleData)
    .join("circle")
    .attr("class", "rule-dot")
    .attr("cx", (d) => x(d.year))
    .attr("cy", (d) => {
      // find nearest point from points data
      const nearest = pointsData.reduce((a, b) =>
        Math.abs(b.year - d.year) < Math.abs(a.year - d.year) ? b : a
      );
      return y(nearest.points_avg);
    })
    .attr("r", 6)
    .attr("fill", "tomato")
    .attr("stroke", "#fff")
    .attr("stroke-width", 1.5)
    .on("mousemove", (event, d) => {
      tooltip
        .style("left", event.pageX + 12 + "px")
        .style("top", event.pageY - 40 + "px")
        .classed("hidden", false);
      tooltip.select("#tooltip-year").text(d.year);
      tooltip.select("#tooltip-rule").text(d.rule);
      tooltip.select("#tooltip-outcome").text(d.outcome);
    })
    .on("mouseout", () => tooltip.classed("hidden", true));

  // Add axis labels
  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", height - 10)
    .attr("text-anchor", "middle")
    .text("Year");

  svg
    .append("text")
    .attr("x", -height / 2)
    .attr("y", 15)
    .attr("text-anchor", "middle")
    .attr("transform", "rotate(-90)")
    .text("Average Points per Game");
});

const leagues = d3.select("#leagues");
const leaguesWidth = +leagues.attr("width");
const leaguesHeight = +leagues.attr("height");
const leaguesMargin = { top: 30, right: 40, bottom: 40, left: 270 };

// Load data
d3.csv("basketball_leagues_duration.csv").then((data) => {
  data.forEach((d) => {
    d.start = +d.start;
    d.end = +d.end;
    d.duration = +d.duration;
  });

  // Sort by start year (or duration)
  data.sort((a, b) => a.start - b.start);

  // Scales
  const x = d3
    .scaleLinear()
    .domain([1890, 2025]) // adjust domain for full timeline
    .range([leaguesMargin.left, leaguesWidth - leaguesMargin.right]);

  const y = d3
    .scaleBand()
    .domain(data.map((d) => d.league))
    .range([leaguesMargin.top, leaguesHeight - leaguesMargin.bottom])
    .padding(0.2);

  // Axes
  leagues
    .append("g")
    .attr("transform", `translate(0,${leaguesHeight - leaguesMargin.bottom})`)
    .call(d3.axisBottom(x).tickFormat(d3.format("d")));

  leagues
    .append("g")
    .attr("transform", `translate(${leaguesMargin.left},0)`)
    .call(d3.axisLeft(y));

  // Bars (showing timeline: Start Year → End Year)
  leagues
    .selectAll(".bar")
    .data(data)
    .join("rect")
    .attr("class", "bar")
    .attr("x", (d) => x(d.start))
    .attr("y", (d) => y(d.league))
    .attr("width", (d) => x(d.end) - x(d.start))
    .attr("height", y.bandwidth())
    .attr("fill", "steelblue");

  // Add start–end labels at the right end of bars
  leagues
    .selectAll(".label")
    .data(data)
    .join("text")
    .attr("class", "label")
    .attr("x", (d) => x(d.end) + 5)
    .attr("y", (d) => y(d.league) + y.bandwidth() / 1.6)
    .attr("fill", "#333")
    .attr("font-size", "12px")
    .text((d) => `${d.start}-${d.end}`);
});

var graphic = d3.select("#circleSVG");
var gWidth = +graphic.attr("width");
var gHeight = +graphic.attr("height");
var gMargin = 50;
var innerRadius = width / 5;
var outerRadius = width / 2 - gMargin;

Promise.all([
  d3.csv("points.csv", (d) => ({ year: +d.year, points_avg: +d.points_avg })),
  d3.csv("nba_rule_changes.csv", (d) => ({
    year: +d.year,
    rule: d.rule,
    outcome: d.outcome,
  })),
  d3.csv("basketball_leagues_duration.csv", (d) => ({
    league: d.league,
    start: +d.start,
    end: +d.end,
    duration: +d.duration,
  })),
]).then(([pointsData, ruleData, leagueData]) => {
  // Scales

  //clean data to only include years from 1950 onward
  // pointsData = pointsData.filter((d) => d.year >= 1950);
  // ruleData = ruleData.filter((d) => d.year >= 1950);
  // //if league ended before 1950, remove it
  // //if league started after 1950, change start to 1950
  // leagueData.forEach((d) => {
  //   if (d.end < 1950) {
  //     d.start = 1950;
  //   }
  // });
  // leagueData = leagueData.filter((d) => d.end >= 1950);
  // console.log(leagueData);

  const radialX = d3
    .scaleLinear()
    .domain([1888, 2025])
    .range([0, 2 * Math.PI]);

  const radialY = d3.scaleRadial(
    [
      d3.min(pointsData, (d) => d.points_avg),

      d3.max(pointsData, (d) => d.points_avg),
    ],
    [gHeight / 5, gHeight / 2 - gMargin]
  );

  //add important rules arcs

  var ruleGroup = graphic
    .append("g")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  ruleGroup
    .selectAll("path")
    .data(ruleData)
    .join("path")
    .attr("d", (d, i) => {
      console.log(d);
      var innerRadius = gHeight / 5;
      const outerRadius = gHeight / 2 - gMargin;
      const startAngle = radialX(d.year - 0.75);
      const endAngle = radialX(d.year + 0.75);
      console.log(innerRadius, outerRadius, startAngle, endAngle);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", "#CFCED2")
    .on("mousemove", (event, d) => {
      leagueTooltip
        .style("left", event.pageX + 12 + "px")
        .style("top", event.pageY - 40 + "px")
        .classed("hidden", false);
      leagueTooltip.select("#tooltip-year").text(d.start);
      leagueTooltip.select("#tooltip-league").text(d.league);
    })
    .on("mouseout", () => leagueTooltip.classed("hidden", true));

  const line = d3
    .lineRadial()
    // .curve(d3.curveLinearClosed)
    .angle((d) => radialX(d.year))
    .radius((d) => radialY(d.points_avg));

  graphic
    .append("path")
    .attr("d", line(pointsData))
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`)
    .attr("stroke", "steelblue")
    .attr("fill", "none");

  // full radius circle for reference
  graphic
    .append("circle")
    // .attr("class", "center")
    .attr("stroke", "blue")
    .attr("fill", "none")
    .attr("opacity", 0.4)
    .attr("r", radialY(d3.max(pointsData, (d) => d.points_avg)))
    .attr("cx", gHeight / 2)
    .attr("cy", gHeight / 2);
  //add arcs for each 2 years of points. starting in 1950
  const colors = [
    "#41868C",
    "#83A3A6",
    "#85577F",
    "#A8719A",
    "#AD7979",
    "#E48282",
    "#EFC478",
  ];

  //sorting so bars can share ringsss
  leagueData.sort((a, b) => d3.ascending(a.duration, b.duration));

  const barWidth = 13;
  const barGap = 2;
  // Tooltip setup
  const leagueTooltip = d3.select("#league-tooltip");

  var arcGroup = graphic
    .append("g")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  arcGroup
    .selectAll("path")
    .data(leagueData)
    .join("path")
    .attr("d", (d, i) => {
      console.log(d);
      var innerRadius = 10;
      //manually place pie slices to optimize space and avoid overlap
      if (i == 3) innerRadius = (i - 2) * (barWidth + barGap);
      else if (i == 1) innerRadius = i * (barWidth + barGap);
      else if (i == 5) innerRadius = 2 * (barWidth + barGap);
      else if (i < 6) innerRadius = 2 * (barWidth + barGap);
      else innerRadius = (i - 6) * (barWidth + barGap);
      const outerRadius = innerRadius + barWidth;
      const startAngle = radialX(d.start);
      const endAngle = radialX(d.end);
      console.log(innerRadius, outerRadius, startAngle, endAngle);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", (d, i) => colors[i % colors.length])
    .on("mousemove", (event, d) => {
      leagueTooltip
        .style("left", event.pageX + 12 + "px")
        .style("top", event.pageY - 40 + "px")
        .classed("hidden", false);
      leagueTooltip.select("#tooltip-year").text(d.start);
      leagueTooltip.select("#tooltip-league").text(d.league);
    })
    .on("mouseout", () => leagueTooltip.classed("hidden", true));
});
