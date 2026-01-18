const svg = d3.select("#chart");
const width = +svg.attr("width");
const height = +svg.attr("height");
const margin = { top: 40, right: 40, bottom: 50, left: 60 };
const colors = [
  "#41868C",
  "#83A3A6",
  "#85577F",
  "#A8719A",
  "#AD7979",
  "#E48282",
  "#EFC478",
];

Promise.all([
  d3.csv("points.csv", (d) => ({
    year: +d.year,
    points_avg: +d.points_avg,
    total_points: +d.threeP,
    three_p: +(d.points_avg - d.threeP * 3),
  })),
  d3.csv("nba_rule_changes.csv", (d) => ({
    year: +d.year,
    rule: d.rule,
    outcome: d.outcome,
  })),
  d3.csv("nba_year_salaries.csv", (d) => ({
    year: +d.year,
    salary: +d.salary,
  })),
]).then(([pointsData, ruleData, salaryData]) => {
  // Scales
  const x = d3
    .scaleLinear()
    .domain(d3.extent(pointsData, (d) => d.year))
    .range([margin.left, width - margin.right]);

  const y = d3
    .scaleLinear()
    .domain([
      d3.min(pointsData, (d) => d.points_avg) - 5,
      d3.max(pointsData, (d) => d.points_avg) + 5,
    ])
    .range([height - margin.bottom, margin.top]);

  console.log(pointsData);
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

  const lineThreeP = d3
    .line()
    .x((d) => x(d.year))
    .y((d) => y(d.three_p))
    .curve(d3.curveMonotoneX);

  svg
    .append("path")
    .datum(pointsData)
    .attr("fill", "none")
    .attr("stroke", "steelblue")
    .attr("stroke-width", 2.5)
    .attr("d", line);

  svg
    .append("path")
    .datum(pointsData)
    .attr("fill", "none")
    .attr("stroke", "red")
    .attr("stroke-width", 2.5)
    .attr("d", lineThreeP);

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

  const salaries = d3.select("#salary");

  const radiusScale = d3
    .scaleRadial()
    .domain([0, d3.max(salaryData, (d) => d.salary)])
    .range([0, 200]);

  const decadeSalaries = salaryData.filter((d) => d.year % 10 == 0);
  console.log(decadeSalaries);
  salaries
    .append("g")
    .attr("transform", `translate(0,20)`)

    .selectAll(".ball")
    .data(decadeSalaries)
    .join("circle")
    .attr("r", (d) => {
      return radiusScale(d.salary);
    })
    //shift it over farther from the center
    .attr("fill", "#073c41ff")
    .attr("opacity", (d, i) => 1 - i * 0.1)
    .attr("cx", (d, i) => 50 + i * i * 8)
    .attr("cy", 200);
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
var gMargin = 40;
var innerRadius = width / 5;
var outerRadius = width / 2 - gMargin;

Promise.all([
  d3.csv("points.csv", (d) => ({
    year: +d.year,
    points_avg: +d.points_avg,
    FG: +d.FG * 2,
    IIIP: +d["3P"] * 3,
  })),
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
  pointsData = pointsData.filter((d) => d.year >= 1950);
  ruleData = ruleData.filter((d) => d.year >= 1950);
  //if league ended before 1950, remove it
  //if league started after 1950, change start to 1950
  leagueData.forEach((d) => {
    if (d.end < 1950) {
      d.start = 1950;
    }
  });
  leagueData = leagueData.filter((d) => d.end >= 1950);
  console.log(leagueData);

  const radialX = d3
    .scaleLinear()
    .domain([1950, 2025])
    .range([0, 2 * Math.PI]);

  const FGMax = d3.max(pointsData, (d) => d.FG);
  const IIIPMax = d3.max(pointsData, (d) => d.IIIP);

  const maxFG_IIIP = Math.max(FGMax, IIIPMax);

  const radialYRungI = d3.scaleRadial(
    [
      100,
      // d3.min(pointsData, (d) => d.points_avg),
      d3.max(pointsData, (d) => d.points_avg),
    ],
    [gHeight / 2 - 2 * gMargin, gHeight / 2 - gMargin]
  );

  const radialYRungII = d3.scaleRadial(
    [0, maxFG_IIIP + 5],
    [gHeight / 2 - 3 * gMargin, gHeight / 2 - 2 * gMargin]
  );

  const radialYRungIII = d3.scaleRadial(
    [0, maxFG_IIIP + 5],
    [gHeight / 2 - 3 * gMargin, gHeight / 2 - 4 * gMargin]
  );

  const tooltip = d3.select("#tooltip");
  //add important rules arcs

  var currentTar;
  var ruleGroup = graphic
    .append("g")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  ruleGroup
    .selectAll("path")
    .data(ruleData)
    .join("path")
    .attr("d", (d, i) => {
      var innerRadius = gHeight / 2 - 2 * gMargin;
      const outerRadius = gHeight;
      const startAngle = radialX(d.year);
      const endAngle = radialX(d.year + 1);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", "#900e2fff")
    .attr("stroke", "#000000ff")
    .attr("opacity", 0.4)
    .attr("stroke-width", 0.5)
    .on("mousemove", (event, d) => {
      tooltip
        .style("left", event.pageX + 12 + "px")
        .style("top", event.pageY - 40 + "px")

        .classed("hidden", false);
      //on hover make arc more opaque
      currentTar = d3.select(event.currentTarget);
      currentTar.attr("opacity", 0.8);
      tooltip.select("#tooltip-year").text(d.year);
      tooltip.select("#tooltip-rule").text(d.rule);
      tooltip.select("#tooltip-outcome").text(d.outcome);
    })
    .on("mouseout", () => {
      tooltip.classed("hidden", true);
      currentTar.attr("opacity", 0.4);
    });

  // const pointsRadiusScale = d3
  //   .scaleLinear()
  //   .domain([0, d3.max(pointsData, (d) => d.FG)])
  //   .range([0, 6]);

  // //add circles to represent number of 2 point shots and 3 point shots
  // //add arcs for average points over the years
  // var FPGroup = graphic
  //   .append("g")
  //   .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  // FPGroup.selectAll("circle")
  //   .data(pointsData)
  //   .join("circle")
  //   .attr("r", (d) => {
  //     //make a circle based on number of 2 point shots
  //     return pointsRadiusScale(d.FG);
  //   })
  //   //shift it over farther from the center
  //   .attr("fill", "#073c41ff")
  //   .attr("cx", (d) => {
  //     const angle = radialX(d.year + 0.5) - Math.PI / 2;
  //     const radius = gHeight / 2 - 2.5 * gMargin;
  //     return radius * Math.cos(angle);
  //   })
  //   .attr("cy", (d) => {
  //     return (
  //       radialYRungII(d.FG) * Math.sin(radialX(d.year + 0.5) - Math.PI / 2)
  //     );
  //   })
  //   .attr("stroke", "#000000ff")
  //   .attr("opacity", 0.3);

  // var IIIGroup = graphic
  //   .append("g")
  //   .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  // //same thing but for 3 point shots
  // IIIGroup.selectAll("circle")
  //   .data(pointsData)
  //   .join("circle")
  //   .attr("r", (d) => {
  //     //make a circle based on number of 3 point shots
  //     return pointsRadiusScale(d.IIIP);
  //   })
  //   //shift it over farther from the center
  //   .attr("fill", "#360741ff")
  //   .attr("cx", (d) => {
  //     const angle = radialX(d.year + 0.5) - Math.PI / 2;
  //     const radius = gHeight / 2 - 2.5 * gMargin;
  //     return radius * Math.cos(angle);
  //   })
  //   .attr("cy", (d) => {
  //     return (
  //       radialYRungII(d.IIIP) * Math.sin(radialX(d.year + 0.5) - Math.PI / 2)
  //     );
  //   })
  //   .attr("stroke", "#000000ff")
  //   .attr("opacity", 0.3);

  /* colored ARCS for points AVG
  
  //colors for arcs
  var pointsColor = d3
    .scaleLinear()
    .domain([
      d3.min(pointsData, (d) => d.points_avg),
      100,
      d3.max(pointsData, (d) => d.points_avg),
    ])
    .range(["#c7cb85ff", "white", "#073c41ff"]);

  //add arcs for average points over the years
  var pointsGroup = graphic
    .append("g")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  pointsGroup
    .selectAll("path")
    .data(pointsData)
    .join("path")
    .attr("d", (d, i) => {
      var innerRadius = gHeight / 2 + -gMargin * 2;
      const outerRadius = gHeight / 2 - gMargin;
      const startAngle = radialX(d.year);
      const endAngle = radialX(d.year + 1);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    //each arc colored based on points average, shades of blue from white to dark blue
    .attr("fill", function (d) {
      return pointsColor(d.points_avg);
    })
    //tooltip for points average
    .on("mousemove", (event, d) => {
      leagueTooltip
        .style("left", event.pageX + 12 + "px")
        .style("top", event.pageY - 40 + "px")
        .classed("hidden", false);
      leagueTooltip.select("#tooltip-year").text(d.year);
      leagueTooltip
        .select("#tooltip-league")
        .text(`Avg Points in ${d.year}: ${d.points_avg.toFixed(2)}`);
    })
    .on("mouseout", () => leagueTooltip.classed("hidden", true));

    ARCS for POINTS AVG ENDS HERE
    */

  // FG
  //colors for arcs of FG
  // var fgColor = d3
  //   .scaleLinear()
  //   .domain([d3.min(pointsData, (d) => d.FG), d3.max(pointsData, (d) => d.FG)])
  //   .range(["#a6eb11ff", "#d48504ff"]);

  // //add arcs for average points over the years
  // var fgGroup = graphic
  //   .append("g")
  //   .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  // fgGroup
  //   .selectAll("path")
  //   .data(pointsData)
  //   .join("path")
  //   .attr("d", (d, i) => {
  //     var innerRadius = gHeight / 2 - 3 * gMargin;
  //     const outerRadius = radialYRungII(d.FG);
  //     const startAngle = radialX(d.year);
  //     const endAngle = radialX(d.year + 1);
  //     return d3.arc()({
  //       innerRadius,
  //       outerRadius,
  //       startAngle,
  //       endAngle,
  //     });
  //   })
  //   //each arc colored based on points average, shades of blue from white to dark blue
  //   .attr("fill", function (d) {
  //     return fgColor(d.FG);
  //   });

  // //add arcs for average three pointers over the years
  // var iiipGroup = graphic
  //   .append("g")
  //   .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  // iiipGroup
  //   .selectAll("path")
  //   .data(pointsData)
  //   .join("path")
  //   .attr("d", (d, i) => {
  //     var innerRadius = gHeight / 2 - 3 * gMargin;
  //     const outerRadius = radialYRungII(d.IIIP);
  //     const startAngle = radialX(d.year);
  //     const endAngle = radialX(d.year + 1);
  //     return d3.arc()({
  //       innerRadius,
  //       outerRadius,
  //       startAngle,
  //       endAngle,
  //     });
  //   })
  //   //each arc colored based on points average, shades of blue from white to dark blue
  //   .attr("fill", function (d) {
  //     return "black";
  //   });

  // area for full points avg
  // const ftLine = d3
  //   .lineRadial()
  //   .curve(d3.curveMonotoneX)
  //   .angle((d) => radialX(d.year));
  // // .radius((d) => radialYRungII(d.FG));

  const ftArea = d3
    .areaRadial()
    .curve(d3.curveNatural)
    .angle((d) => radialX(d.year));

  graphic
    .append("path")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`)
    // .attr("stroke", "steelblue")
    .attr("fill", "#3fb5c0ff")
    .attr(
      "d",
      ftArea
        .innerRadius(gHeight / 2 - 2 * gMargin)
        .outerRadius((d) => radialYRungI(d.points_avg))(pointsData)
    );

  // line for 3 point
  const iiipLine = d3
    .lineRadial()
    .curve(d3.curveBumpX)
    .angle((d) => radialX(d.year));
  // .radius((d) => radialYRungII(d.FG));

  graphic
    .append("path")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`)
    .attr("stroke", "steelblue")
    .attr("fill", "orange")
    .attr("opacity", 0.3)
    .attr(
      "d",
      ftArea
        .innerRadius(gHeight / 2 - 3 * gMargin)
        .outerRadius((d) => radialYRungII(d.IIIP))(pointsData)
    );
  console.log(pointsData);

  //sorting so bars can share ringsss
  leagueData.sort((a, b) => d3.ascending(a.duration, b.duration));

  // const barWidth = 13;
  // const barGap = 2;

  // // Tooltip setup
  const leagueTooltip = d3.select("#league-tooltip");

  // var arcGroup = graphic
  //   .append("g")
  //   .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  // arcGroup
  //   .selectAll("path")
  //   .data(leagueData)
  //   .join("path")
  //   .attr("d", (d, i) => {
  //     console.log(d);
  //     var innerRadius = 10;
  //     //manually place pie slices to optimize space and avoid overlap
  //     if (i == 3) innerRadius = (i - 2) * (barWidth + barGap);
  //     else if (i == 1) innerRadius = i * (barWidth + barGap);
  //     else if (i == 5) innerRadius = 2 * (barWidth + barGap);
  //     else if (i < 6) innerRadius = 2 * (barWidth + barGap);
  //     else innerRadius = (i - 6) * (barWidth + barGap);
  //     const outerRadius = innerRadius + barWidth;
  //     const startAngle = radialX(d.start);
  //     const endAngle = radialX(d.end);
  //     console.log(innerRadius, outerRadius, startAngle, endAngle);
  //     return d3.arc()({
  //       innerRadius,
  //       outerRadius,
  //       startAngle,
  //       endAngle,
  //     });
  //   })
  //   .attr("fill", (d, i) => colors[i % colors.length])
  //   .on("mousemove", (event, d) => {
  //     leagueTooltip
  //       .style("left", event.pageX + 12 + "px")
  //       .style("top", event.pageY - 40 + "px")
  //       .classed("hidden", false);
  //     leagueTooltip.select("#tooltip-year").text(d.start);
  //     leagueTooltip.select("#tooltip-league").text(d.league);
  //   })
  //   .on("mouseout", () => leagueTooltip.classed("hidden", true));

  //arcs for gridlines
  var gridGroup = graphic
    .append("g")
    .attr("transform", `translate(${gHeight / 2},${gHeight / 2})`);

  gridGroup
    .selectAll("path")
    .data(pointsData)
    .join("path")
    .attr("d", (d, i) => {
      var innerRadius = 0;
      const outerRadius = gHeight / 2 - 2 * gMargin;
      const startAngle = radialX(d.year);
      const endAngle = radialX(d.year + 1);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", "none")
    .attr("stroke", "#000000ff")
    .attr("opacity", 0.1)
    .attr("stroke-width", 0.25);

  // full radius circle for reference RUNGI
  gridGroup
    .append("circle")
    // .attr("class", "center")
    .attr("stroke", "#000000ff")
    .attr("fill", "none")
    .attr("stroke-width", 0.25)
    .attr("opacity", 0)
    .attr("r", gHeight / 2 - gMargin)
    .attr("cx", 0)
    .attr("cy", 0);

  // next mark RUNGII
  gridGroup
    .append("circle")
    // .attr("class", "center")
    .attr("stroke", "#000000ff")
    .attr("fill", "none")
    .attr("stroke-width", 0.25)
    .attr("opacity", 0.5)
    .attr("r", gHeight / 2 - 2 * gMargin)
    .attr("cx", 0)
    .attr("cy", 0);

  // next mark RUNGIII
  gridGroup
    .append("circle")
    // .attr("class", "center")
    .attr("stroke", "#000000ff")
    .attr("fill", "none")
    .attr("stroke-width", 0.25)
    .attr("opacity", 0.5)
    .attr("r", gHeight / 2 - 3 * gMargin)
    .attr("cx", 0)
    .attr("cy", 0);
});
