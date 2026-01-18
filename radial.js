var radial = d3.select("#radialSVG");
var gWidth = +radial.attr("width");
var gHeight = +radial.attr("height");
var gMargin = 40;

Promise.all([
  d3.csv("points.csv", (d) => ({
    year: +d.year,
    points_avg: +d.points_avg,
    FG: +d.FG * 2,
    IIIP: +d["3P"] * 3,
    offensive: +d.Offensive,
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

  const rungI = gWidth / 2 - 2 * gMargin;
  const rungII = gWidth / 2 - 3 * gMargin;
  const rungIII = gWidth / 2 - 4 * gMargin;
  const rungIV = gWidth / 2 - 5 * gMargin;
  const rungV = gWidth / 2 - 6 * gMargin;

  const outerRadius = gWidth / 2;

  const radialX = d3
    .scaleLinear()
    .domain([1950, 2025])
    .range([-0.5 * Math.PI, 0.5 * Math.PI]);

  const radialYRungI = d3.scaleRadial(
    [
      d3.min(pointsData, (d) => d.points_avg),
      d3.max(pointsData, (d) => d.points_avg),
    ],
    [rungIII, rungI]
  );

  const radialYRungIII = d3.scaleRadial(
    [
      0,
      // d3.min(pointsData, (d) => d.points_avg),
      d3.max(pointsData, (d) => d.IIIP),
    ],
    [rungIII + 5, rungII]
  );

  const pointsRadiusScale = d3
    .scaleLinear()
    .domain([0, d3.max(pointsData, (d) => d.IIIP)])
    .range([0, 6]);
  // compute min offensive ratio ignoring null/zero values
  const minOffensive =
    d3.min(pointsData, (d) =>
      d.offensive && d.offensive > 0 ? d.offensive : undefined
    ) ?? 0;
  const maxOffensive = d3.max(pointsData, (d) => d.offensive) ?? 0;

  //tooltip
  const tooltip = d3.select("#tooltip");
  // colors for arcs
  var pointsColor = d3
    .scaleLinear()
    .domain([minOffensive, maxOffensive])
    .range(["white", "#073c41ff"]);

  //make arc that takes up half the circle

  //arcs for rules
  var gridGroup = radial
    .append("g")
    .attr("transform", `translate(${outerRadius},${gHeight - gMargin})`);

  gridGroup
    .selectAll("path")
    .data(ruleData)
    .join("path")
    .attr("d", (d, i) => {
      if (d.year == 2025) return;
      var innerRadius = rungIII;
      const outerRadius = gWidth;
      //start at angle 0 and go to half circle
      const startAngle = radialX(d.year);
      const endAngle = radialX(d.year + 1.01);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", "#5fd78dff")
    .attr("stroke", "#545454ff")
    .attr("opacity", 0.6)
    .attr("stroke-width", 0.15)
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

  const ftArea = d3
    .areaRadial()
    .curve(d3.curveNatural)
    .angle((d) => radialX(d.year));

  const pointsArea = radial
    .append("g")
    .attr("transform", `translate(${outerRadius},${gHeight - gMargin})`);
  pointsArea
    .append("path")
    // .attr("stroke", "steelblue")
    .attr("fill", "#6e9599ff")
    .attr(
      "d",
      ftArea
        .innerRadius(rungIV + 10)
        .outerRadius((d) => radialYRungI(d.points_avg))(pointsData)
    );

  //make long arcs for the offensive ratio
  var offensiveGroup = radial
    .append("g")
    .attr("transform", `translate(${outerRadius},${gHeight - gMargin})`);

  offensiveGroup
    .selectAll("path")
    .data(pointsData)
    .join("path")
    .attr("d", (d, i) => {
      if (d.year == 2025) return;
      var innerRadius = rungIV - 10;
      const outerRadius = rungIII - 10;
      //start at angle 0 and go to half circle
      const startAngle = radialX(d.year);
      const endAngle = radialX(d.year + 1.01);
      return d3.arc()({
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
      });
    })
    .attr("fill", function (d) {
      return pointsColor(d.offensive);
    })
    .attr("stroke", "#000000ff")
    .attr("opacity", 1)
    .attr("stroke-width", 0.0);

  //circles for num of 3 pointers
  var FPGroup = radial
    .append("g")
    .attr("transform", `translate(${outerRadius},${gHeight - gMargin})`);

  FPGroup.selectAll("circle")
    .data(pointsData)
    .join("circle")
    .attr("r", (d) => {
      //make a circle based on number of 3 point shots
      return pointsRadiusScale(d.IIIP);
    })
    //shift it over farther from the center
    .attr("fill", "#cbe2c7ff")
    .attr("cx", (d) => {
      const angle = radialX(d.year - 0.5) - Math.PI / 2;
      const radius = rungIII + 5;
      return radius * Math.cos(angle);
    })
    .attr(
      "cy",
      (d) => radialYRungIII(0) * Math.sin(radialX(d.year - 0.5) - Math.PI / 2)
    )

    .attr("opacity", 0.6);
});
