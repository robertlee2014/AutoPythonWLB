package main

import (
	"flag"
	"github.com/gin-gonic/gin"
	"gitlab.local/golibrary/resp"
	"golang.org/x/sys/unix"
	"log"
	"os"
	"os/exec"
	"os/signal"
)

var daemonType bool

func init() {
	vFlag := &flag.FlagSet{}
	vFlag.BoolVar(&daemonType, "D", false, "Run in daemon")
	err := vFlag.Parse(os.Args[1:])
	if err != nil {
		os.Exit(255)
	}
}

func main() {
	if daemonType {
		cmd := exec.Command(os.Args[0])
		cmd.Env = append(os.Environ(), "__Daemon=true")
		if err := cmd.Start(); err != nil {
			log.Fatalln(err)
		}
		return
	}
	if os.Getenv("__Daemon") == "true" {
		stdOut, err := os.OpenFile("/var/log/WebAI2API.log", os.O_TRUNC|os.O_RDWR|os.O_CREATE, 0640)
		if err != nil {
			log.Fatalln(err)
		}
		defer stdOut.Close()
		os.Stdout = stdOut
		os.Stderr = stdOut
	}
	gin.SetMode(gin.ReleaseMode)
	route := gin.New()
	route.Use(gin.Recovery(), gin.Logger())

	g := route.Group("/WebAI2API")
	{
		g.GET("/", resp.WrapResp(func(c *gin.Context) (interface{}, error) {
			return "WebAI2API - Web to AI API Service", nil
		}))

		g.GET("/status", resp.WrapResp(func(c *gin.Context) (interface{}, error) {
			return map[string]interface{}{
				"service": "WebAI2API",
				"status":  "running",
			}, nil
		}))
	}

	sockFile := "/var/api/WebAI2API.sock"
	go func() {
		ch := make(chan os.Signal)
		signal.Notify(ch, unix.SIGINT, unix.SIGTERM, unix.SIGQUIT, unix.SIGHUP)
		<-ch
		_ = os.Remove(sockFile)
		os.Exit(0)
	}()
	if err := route.RunUnix(sockFile); err != nil {
		log.Panicln(err)
	}
}
