CC := gcc
CFLAGS := -Wall -O2
LDFLAGS :=

TARGET := WebAI2API
SRC := main.go

.PHONY: all clean install uninstall

all: $(TARGET)

$(TARGET): $(SRC)
	go build -o $(TARGET) $(SRC)

install: $(TARGET)
	install -d /usr/bin
	install -m 755 $(TARGET) /usr/bin/

uninstall:
	rm -f /usr/bin/$(TARGET)

clean:
	rm -f $(TARGET)
